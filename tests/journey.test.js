const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const app = require('../apps/api/src/app');
const prisma = require('../apps/api/src/db/client');

let server;
let baseUrl;
let ownerCookie;
let buyerCookie;
let intruderCookie;
let moderatorCookie;
let publishedListing;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  const timestamp = Date.now();

  // 1. Register Owner
  const ownerRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `owner_${timestamp}@journey.local`,
      password: 'OwnerPassword123!',
      displayName: 'Journey Owner',
      role: 'OWNER',
    }),
  });
  ownerCookie = ownerRes.headers.get('set-cookie').split(';')[0];

  // 2. Register Buyer
  const buyerRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `buyer_${timestamp}@journey.local`,
      password: 'BuyerPassword123!',
      displayName: 'Journey Buyer',
      role: 'BUYER_TENANT',
    }),
  });
  buyerCookie = buyerRes.headers.get('set-cookie').split(';')[0];

  // 3. Register Second Buyer
  const intruderRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `buyer2_${timestamp}@journey.local`,
      password: 'BuyerPassword123!',
      displayName: 'Journey Buyer 2',
      role: 'BUYER_TENANT',
    }),
  });
  intruderCookie = intruderRes.headers.get('set-cookie').split(';')[0];

  // 4. Create Moderator user & session
  const modUser = await prisma.user.create({
    data: {
      email: `mod_${timestamp}@journey.local`,
      role: 'MODERATOR',
      status: 'ACTIVE',
      passwordHash: '$2b$10$demoPasswordHashPlaceholderForLocalEnvironment123456',
      profile: {
        create: {
          displayName: 'Journey Moderator',
        },
      },
    },
  });

  const modRawToken = `journey_mod_${timestamp}_1234567890abcdef1234567890abcdef`;
  const modTokenHash = crypto.createHash('sha256').update(modRawToken).digest('hex');
  await prisma.session.create({
    data: {
      userId: modUser.id,
      tokenHash: modTokenHash,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });
  moderatorCookie = `bp_session=${modRawToken}`;

  // 5. Create draft property by owner
  const createRes = await fetch(`${baseUrl}/api/v1/properties`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: ownerCookie,
    },
    body: JSON.stringify({
      title: `Greenwood Luxury Villa ${timestamp}`,
      description: 'Stunning luxury villa with private garden, clubhouse and RERA verified approval.',
      purpose: 'SALE',
      category: 'VILLA',
      price: 28500000,
      builtUpArea: 3400,
      areaUnit: 'SQ_FT',
      address: {
        state: 'Karnataka',
        city: 'Bengaluru',
        locality: 'Whitefield',
        pincode: '560066',
        addressLine: 'Villa 14, Phase 2, Greenwood Meadows',
      },
      features: {
        bedrooms: 4,
        bathrooms: 4,
        parkingSpaces: 2,
        facing: 'NORTH_EAST',
      },
    }),
  });
  const createData = await createRes.json();
  const propertyId = createData.data.id;

  // Submit for review
  await fetch(`${baseUrl}/api/v1/properties/${propertyId}/submit`, {
    method: 'POST',
    headers: { Cookie: ownerCookie },
  });

  // Moderator approves and publishes listing
  const reviewRes = await fetch(`${baseUrl}/api/v1/admin/listings/${propertyId}/review`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: moderatorCookie,
    },
    body: JSON.stringify({
      decision: 'APPROVED',
      reason: 'Verified title deeds, RERA clearance and approved layout plans.',
      notes: 'All documents confirmed in order.',
    }),
  });
  const reviewJson = await reviewRes.json();
  publishedListing = reviewJson.data.property;
});

test.after(async () => {
  await prisma.$disconnect();
  await new Promise((resolve) => server.close(resolve));
});

test('Core Journey: 1. Property Discovery & Filtering via Search API', async () => {
  const searchRes = await fetch(
    `${baseUrl}/api/v1/properties?city=Bengaluru&category=VILLA&purpose=SALE&minPrice=20000000&maxPrice=35000000`
  );
  assert.strictEqual(searchRes.status, 200);

  const body = await searchRes.json();
  assert(Array.isArray(body.data));
  const found = body.data.some((p) => p.id === publishedListing.id);
  assert.strictEqual(found, true, 'Created listing should appear in filtered search results');
});

test('Core Journey: 2. View Property Detail by Slug with Privacy Shielding', async () => {
  const detailRes = await fetch(`${baseUrl}/api/v1/properties/${publishedListing.slug}`);
  assert.strictEqual(detailRes.status, 200);

  const body = await detailRes.json();
  assert.strictEqual(body.data.id, publishedListing.id);
  assert.strictEqual(body.data.address.city, 'Bengaluru');

  // Verify full addressLine is shielded for public visitors
  assert.strictEqual(
    body.data.address.addressLine,
    undefined,
    'Exact street addressLine must not be exposed to unauthenticated public visitors'
  );
});

test('Core Journey: 3. Buyer Saves and Unsaves Property (Bookmarks)', async () => {
  // Save property
  const saveRes = await fetch(`${baseUrl}/api/v1/properties/${publishedListing.id}/save`, {
    method: 'POST',
    headers: { Cookie: buyerCookie },
  });
  assert.strictEqual(saveRes.status, 200);
  const saveJson = await saveRes.json();
  assert.strictEqual(saveJson.data.saved, true);

  // List saved properties
  const listRes = await fetch(`${baseUrl}/api/v1/me/saved-properties`, {
    headers: { Cookie: buyerCookie },
  });
  assert.strictEqual(listRes.status, 200);
  const listBody = await listRes.json();
  assert(listBody.data.properties.some((p) => p.property.id === publishedListing.id));

  // Unsave property
  const unsaveRes = await fetch(`${baseUrl}/api/v1/properties/${publishedListing.id}/save`, {
    method: 'DELETE',
    headers: { Cookie: buyerCookie },
  });
  assert.strictEqual(unsaveRes.status, 200);
  const unsaveJson = await unsaveRes.json();
  assert.strictEqual(unsaveJson.data.saved, false);

  // Verify no longer saved
  const verifyRes = await fetch(`${baseUrl}/api/v1/me/saved-properties`, {
    headers: { Cookie: buyerCookie },
  });
  const verifyBody = await verifyRes.json();
  assert(!verifyBody.data.properties.some((p) => p.property.id === publishedListing.id));
});

test('Core Journey: 4. Buyer Enquires with 10-Digit Phone & Duplicate Prevention', async () => {
  const validPayload = {
    name: 'Rohan Sharma',
    email: 'rohan.sharma@example.com',
    phone: '9876543210',
    message: 'Hello, I am interested in viewing this villa this weekend. Please share details.',
    consentGiven: true,
  };

  // 1st Enquiry: Success
  const res1 = await fetch(`${baseUrl}/api/v1/properties/${publishedListing.id}/enquiries`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: buyerCookie,
    },
    body: JSON.stringify(validPayload),
  });
  assert.strictEqual(res1.status, 201);
  const body1 = await res1.json();
  assert(body1.data.enquiry.id);

  // 2nd Enquiry immediately after with same phone: Rejected as duplicate (409)
  const res2 = await fetch(`${baseUrl}/api/v1/properties/${publishedListing.id}/enquiries`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: buyerCookie,
    },
    body: JSON.stringify(validPayload),
  });
  assert.strictEqual(res2.status, 409);
  const body2 = await res2.json();
  assert.strictEqual(body2.error.code, 'CONFLICT');
});

test('Core Journey: 5. Visit Scheduling & Conflict Detection', async () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 4);
  const visitDateStr = tomorrow.toISOString().split('T')[0];
  const timeSlot = '14:00 - 16:00';

  // Buyer requests visit
  const visitRes = await fetch(`${baseUrl}/api/v1/properties/${publishedListing.id}/visits`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: buyerCookie,
    },
    body: JSON.stringify({
      visitDate: visitDateStr,
      timeSlot,
      notes: 'Afternoon inspection preferred around 2pm.',
    }),
  });
  assert.strictEqual(visitRes.status, 201);
  const visitBody = await visitRes.json();
  assert.strictEqual(visitBody.data.visitRequest.status, 'PENDING');
  const visitId = visitBody.data.visitRequest.id;

  // Owner confirms visit
  const confirmRes = await fetch(`${baseUrl}/api/v1/visits/${visitId}/respond`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: ownerCookie,
    },
    body: JSON.stringify({ status: 'CONFIRMED' }),
  });
  assert.strictEqual(confirmRes.status, 200);

  // Another buyer tries to book the EXACT SAME confirmed slot -> Rejected (409)
  const conflictRes = await fetch(`${baseUrl}/api/v1/properties/${publishedListing.id}/visits`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: intruderCookie,
    },
    body: JSON.stringify({
      visitDate: visitDateStr,
      timeSlot,
      notes: 'Would like to view at the same time.',
    }),
  });
  assert.strictEqual(conflictRes.status, 409);
  const conflictBody = await conflictRes.json();
  assert.strictEqual(conflictBody.error.code, 'CONFLICT');
});

test('Core Journey: 6. Abuse Reporting and Moderator Audit Resolution Desk', async () => {
  // Public user reports property
  const reportRes = await fetch(`${baseUrl}/api/v1/properties/${publishedListing.id}/report`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: buyerCookie,
    },
    body: JSON.stringify({
      reasonCategory: 'PRICE_MISMATCH',
      description: 'Price quoted includes registration and car parking which was stated differently on call.',
    }),
  });
  assert.strictEqual(reportRes.status, 201);
  const reportBody = await reportRes.json();
  const reportId = reportBody.data.report.id;
  assert.ok(reportId);

  // Moderator lists reports
  const listReportsRes = await fetch(`${baseUrl}/api/v1/admin/reports`, {
    headers: { Cookie: moderatorCookie },
  });
  assert.strictEqual(listReportsRes.status, 200);
  const listReportsBody = await listReportsRes.json();
  assert(listReportsBody.data.some((r) => r.id === reportId));

  // Moderator resolves report with reasoned explanation
  const resolveRes = await fetch(`${baseUrl}/api/v1/admin/reports/${reportId}/resolve`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: moderatorCookie,
    },
    body: JSON.stringify({
      resolved: true,
      notes: 'Contacted owner to clarify pricing breakdown and validated base rate.',
    }),
  });
  assert.strictEqual(resolveRes.status, 200);
  const resolveBody = await resolveRes.json();
  assert.strictEqual(resolveBody.data.report.resolved, true);

  // Verify Audit Log was recorded
  const auditRes = await fetch(`${baseUrl}/api/v1/admin/audit-logs`, {
    headers: { Cookie: moderatorCookie },
  });
  assert.strictEqual(auditRes.status, 200);
  const auditBody = await auditRes.json();
  assert(auditBody.data.some((log) => log.action === 'REPORT_RESOLVED'));
});
