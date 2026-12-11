const test = require('node:test');
const assert = require('node:assert');
const app = require('../apps/api/src/app');
const prisma = require('../apps/api/src/db/client');

let server;
let baseUrl;
let ownerCookie;
let buyerCookie;
let intruderCookie;
let testProperty;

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
      email: `owner_${timestamp}@enquirytest.local`,
      password: 'OwnerPassword123!',
      displayName: 'Enquiry Test Owner',
      role: 'OWNER',
    }),
  });
  ownerCookie = ownerRes.headers.get('set-cookie').split(';')[0];

  // 2. Register Buyer
  const buyerRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `buyer_${timestamp}@enquirytest.local`,
      password: 'BuyerPassword123!',
      displayName: 'Enquiry Test Buyer',
      role: 'BUYER_TENANT',
    }),
  });
  buyerCookie = buyerRes.headers.get('set-cookie').split(';')[0];

  // 3. Register Intruder
  const intruderRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `intruder_${timestamp}@enquirytest.local`,
      password: 'IntruderPassword123!',
      displayName: 'Intruder User',
      role: 'OWNER',
    }),
  });
  intruderCookie = intruderRes.headers.get('set-cookie').split(';')[0];

  // 4. Create a test property for the Owner and publish it
  const createRes = await fetch(`${baseUrl}/api/v1/properties`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: ownerCookie,
    },
    body: JSON.stringify({
      title: 'Green View 3BHK Residency',
      description: 'Well-lit luxury home in quiet gated enclave.',
      purpose: 'SALE',
      category: 'APARTMENT',
      price: 15000000,
      builtUpArea: 1850,
      areaUnit: 'SQ_FT',
      address: {
        state: 'Karnataka',
        city: 'Bengaluru',
        locality: 'Indiranagar',
        pincode: '560038',
      },
    }),
  });
  const createJson = await createRes.json();
  const propertyId = createJson.data.id;

  // Make it PUBLISHED for discovery & enquiries
  testProperty = await prisma.property.update({
    where: { id: propertyId },
    data: { status: 'PUBLISHED' },
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await prisma.$disconnect();
});

test('Enquiry API - Submits enquiry successfully on published property', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties/${testProperty.id}/enquiries`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: buyerCookie,
    },
    body: JSON.stringify({
      name: 'Rohan Mehra',
      email: 'rohan.mehra@example.com',
      phone: '9845012345',
      message: 'Interested in site visit this weekend. Please call back.',
      consentGiven: true,
    }),
  });

  assert.strictEqual(res.status, 201);
  const json = await res.json();
  assert.ok(json.data.enquiry.id);
  assert.strictEqual(json.data.enquiry.name, 'Rohan Mehra');
  assert.strictEqual(json.data.enquiry.status, 'NEW');
  assert.strictEqual(json.data.enquiry.phone, '9845012345');

  // Verify property enquiriesCount was incremented
  const updatedProp = await prisma.property.findUnique({ where: { id: testProperty.id } });
  assert.strictEqual(updatedProp.enquiriesCount, 1);
});

test('Enquiry API - Prevents duplicate spam submissions within 1 hour', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties/${testProperty.id}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Rohan Duplicate',
      email: 'rohan.mehra@example.com',
      phone: '9845012345',
      message: 'Sending another enquiry immediately...',
      consentGiven: true,
    }),
  });

  assert.strictEqual(res.status, 409);
  const json = await res.json();
  assert.strictEqual(json.error.code, 'CONFLICT');
});

test('Enquiry API - Rejects invalid phone numbers and missing consent', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties/${testProperty.id}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Bad Lead',
      email: 'bad.lead@example.com',
      phone: '12345', // Invalid phone format
      consentGiven: false, // Consent missing
    }),
  });

  assert.strictEqual(res.status, 400);
  const json = await res.json();
  assert.strictEqual(json.error.code, 'VALIDATION_ERROR');
  assert.ok(json.error.details.some((d) => d.field === 'phone'));
  assert.ok(json.error.details.some((d) => d.field === 'consentGiven'));
});

test('Enquiry API - Owner retrieves received leads at /api/v1/me/enquiries', async () => {
  const res = await fetch(`${baseUrl}/api/v1/me/enquiries?type=received`, {
    headers: { Cookie: ownerCookie },
  });

  assert.strictEqual(res.status, 200);
  const json = await res.json();
  assert.ok(Array.isArray(json.data));
  assert.ok(json.data.length >= 1);
  const lead = json.data[0];
  assert.strictEqual(lead.property.id, testProperty.id);
  assert.strictEqual(lead.name, 'Rohan Mehra');
});

test('Enquiry API - Owner updates enquiry status (NEW -> CONTACTED)', async () => {
  // Find enquiry
  const lead = await prisma.enquiry.findFirst({
    where: { propertyId: testProperty.id },
  });

  const res = await fetch(`${baseUrl}/api/v1/enquiries/${lead.id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: ownerCookie,
    },
    body: JSON.stringify({ status: 'CONTACTED' }),
  });

  assert.strictEqual(res.status, 200);
  const json = await res.json();
  assert.strictEqual(json.data.enquiry.status, 'CONTACTED');
});

test('Enquiry API - Non-owner cannot update enquiry status (IDOR Guard)', async () => {
  const lead = await prisma.enquiry.findFirst({
    where: { propertyId: testProperty.id },
  });

  const res = await fetch(`${baseUrl}/api/v1/enquiries/${lead.id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: intruderCookie,
    },
    body: JSON.stringify({ status: 'CLOSED' }),
  });

  assert.strictEqual(res.status, 403);
  const json = await res.json();
  assert.strictEqual(json.error.code, 'FORBIDDEN');
});

test('Saved Properties API - Save and unsave bookmark flow', async () => {
  // 1. Save property
  const saveRes = await fetch(`${baseUrl}/api/v1/properties/${testProperty.id}/save`, {
    method: 'POST',
    headers: { Cookie: buyerCookie },
  });
  assert.strictEqual(saveRes.status, 200);
  const saveJson = await saveRes.json();
  assert.strictEqual(saveJson.data.saved, true);

  // 2. Fetch saved properties list
  const listRes = await fetch(`${baseUrl}/api/v1/me/saved-properties`, {
    headers: { Cookie: buyerCookie },
  });
  assert.strictEqual(listRes.status, 200);
  const listJson = await listRes.json();
  assert.ok(Array.isArray(listJson.data.properties));
  assert.ok(listJson.data.properties.some((p) => p.property.id === testProperty.id));

  // 3. Unsave property
  const unsaveRes = await fetch(`${baseUrl}/api/v1/properties/${testProperty.id}/save`, {
    method: 'DELETE',
    headers: { Cookie: buyerCookie },
  });
  assert.strictEqual(unsaveRes.status, 200);
  const unsaveJson = await unsaveRes.json();
  assert.strictEqual(unsaveJson.data.saved, false);

  // 4. Verify no longer in saved list
  const afterListRes = await fetch(`${baseUrl}/api/v1/me/saved-properties`, {
    headers: { Cookie: buyerCookie },
  });
  const afterListJson = await afterListRes.json();
  assert.strictEqual(
    afterListJson.data.properties.some((p) => p.property.id === testProperty.id),
    false
  );
});

test('Visit Request API - Schedule visit and prevent transactional double-booking', async () => {
  // Set date tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const visitDateStr = tomorrow.toISOString().split('T')[0];
  const timeSlot = '10:00 - 12:00';

  // 1. Buyer schedules visit
  const scheduleRes = await fetch(`${baseUrl}/api/v1/properties/${testProperty.id}/visits`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: buyerCookie,
    },
    body: JSON.stringify({
      visitDate: visitDateStr,
      timeSlot,
      notes: 'Coming with family to inspect.',
    }),
  });

  assert.strictEqual(scheduleRes.status, 201);
  const scheduleJson = await scheduleRes.json();
  const visitId = scheduleJson.data.visitRequest.id;
  assert.strictEqual(scheduleJson.data.visitRequest.status, 'PENDING');

  // 2. Duplicate buyer request for same slot is blocked
  const dupRes = await fetch(`${baseUrl}/api/v1/properties/${testProperty.id}/visits`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: buyerCookie,
    },
    body: JSON.stringify({
      visitDate: visitDateStr,
      timeSlot,
    }),
  });
  assert.strictEqual(dupRes.status, 409);

  // 3. Owner confirms visit
  const confirmRes = await fetch(`${baseUrl}/api/v1/visits/${visitId}/respond`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: ownerCookie,
    },
    body: JSON.stringify({ status: 'CONFIRMED' }),
  });
  assert.strictEqual(confirmRes.status, 200);
  const confirmJson = await confirmRes.json();
  assert.strictEqual(confirmJson.data.visitRequest.status, 'CONFIRMED');

  // 4. Another user tries to book the same confirmed slot -> conflict blocked
  const conflictRes = await fetch(`${baseUrl}/api/v1/properties/${testProperty.id}/visits`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: intruderCookie,
    },
    body: JSON.stringify({
      visitDate: visitDateStr,
      timeSlot,
    }),
  });
  assert.strictEqual(conflictRes.status, 409);
  const conflictJson = await conflictRes.json();
  assert.strictEqual(conflictJson.error.code, 'CONFLICT');
});

test('Notifications API - Notifications are persisted and readable', async () => {
  // Owner should have received notifications for enquiry and visit
  const notifRes = await fetch(`${baseUrl}/api/v1/me/notifications`, {
    headers: { Cookie: ownerCookie },
  });
  assert.strictEqual(notifRes.status, 200);
  const notifJson = await notifRes.json();
  assert.ok(Array.isArray(notifJson.data.notifications));
  assert.ok(notifJson.data.notifications.length >= 2);

  // Mark all as read
  const readAllRes = await fetch(`${baseUrl}/api/v1/notifications/read-all`, {
    method: 'PATCH',
    headers: { Cookie: ownerCookie },
  });
  assert.strictEqual(readAllRes.status, 200);

  // Verify unread count is 0
  const afterRes = await fetch(`${baseUrl}/api/v1/me/notifications`, {
    headers: { Cookie: ownerCookie },
  });
  const afterJson = await afterRes.json();
  assert.strictEqual(afterJson.data.unreadCount, 0);
});
