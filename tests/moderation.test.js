const test = require('node:test');
const assert = require('node:assert');
const app = require('../apps/api/src/app');
const prisma = require('../apps/api/src/db/client');

let server;
let baseUrl;
let moderatorCookie;
let adminCookie;
let ownerCookie;
let buyerCookie;
let draftPropertyId;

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
      email: `owner_${timestamp}@modtest.local`,
      password: 'OwnerPassword123!',
      displayName: 'Mod Test Owner',
      role: 'OWNER',
    }),
  });
  ownerCookie = ownerRes.headers.get('set-cookie').split(';')[0];

  // 2. Register Buyer
  const buyerRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `buyer_${timestamp}@modtest.local`,
      password: 'BuyerPassword123!',
      displayName: 'Mod Test Buyer',
      role: 'BUYER_TENANT',
    }),
  });
  buyerCookie = buyerRes.headers.get('set-cookie').split(';')[0];

  // 3. Create Moderator user in DB directly and login via session
  const modUser = await prisma.user.create({
    data: {
      email: `moderator_${timestamp}@bharatproperty.local`,
      role: 'MODERATOR',
      status: 'ACTIVE',
      passwordHash: '$2b$10$demoPasswordHashPlaceholderForLocalEnvironment123456',
      profile: {
        create: {
          displayName: 'Auditor Desk Lead',
          city: 'Bengaluru',
          state: 'Karnataka',
        },
      },
    },
  });

  // Create session for moderator
  const modRawToken = `mod_token_${timestamp}_1234567890abcdef1234567890abcdef`;
  const crypto = require('crypto');
  const modTokenHash = crypto.createHash('sha256').update(modRawToken).digest('hex');
  await prisma.session.create({
    data: {
      tokenHash: modTokenHash,
      userId: modUser.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });
  moderatorCookie = `bp_session=${modRawToken}`;

  // 4. Create Admin user in DB directly
  const adminUser = await prisma.user.create({
    data: {
      email: `admin_${timestamp}@bharatproperty.local`,
      role: 'ADMIN',
      status: 'ACTIVE',
      passwordHash: '$2b$10$demoPasswordHashPlaceholderForLocalEnvironment123456',
      profile: {
        create: {
          displayName: 'Platform Administrator',
          city: 'Bengaluru',
          state: 'Karnataka',
        },
      },
    },
  });

  const adminRawToken = `admin_token_${timestamp}_1234567890abcdef1234567890abcdef`;
  const adminTokenHash = crypto.createHash('sha256').update(adminRawToken).digest('hex');
  await prisma.session.create({
    data: {
      tokenHash: adminTokenHash,
      userId: adminUser.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });
  adminCookie = `bp_session=${adminRawToken}`;

  // 5. Owner creates a draft property and submits for review
  const createRes = await fetch(`${baseUrl}/api/v1/properties`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: ownerCookie,
    },
    body: JSON.stringify({
      title: 'Sunrise Vista Penthouse',
      description: 'Stunning luxury penthouse with private terrace and lake view.',
      purpose: 'SALE',
      category: 'APARTMENT',
      price: 28000000,
      builtUpArea: 3200,
      areaUnit: 'SQ_FT',
      address: {
        state: 'Karnataka',
        city: 'Bengaluru',
        locality: 'Hebbal',
        pincode: '560024',
      },
    }),
  });
  const createJson = await createRes.json();
  draftPropertyId = createJson.data.id;

  // Submit for review
  await fetch(`${baseUrl}/api/v1/properties/${draftPropertyId}/submit`, {
    method: 'POST',
    headers: { Cookie: ownerCookie },
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await prisma.$disconnect();
});

test('Moderation Permissions - Blocks unauthenticated and non-moderator access', async () => {
  // 1. Unauthenticated attempt to view admin listings
  const unauthRes = await fetch(`${baseUrl}/api/v1/admin/listings`);
  assert.strictEqual(unauthRes.status, 401);

  // 2. Buyer attempt to view admin listings
  const buyerRes = await fetch(`${baseUrl}/api/v1/admin/listings`, {
    headers: { Cookie: buyerCookie },
  });
  assert.strictEqual(buyerRes.status, 403);

  // 3. Owner attempt to review listing
  const ownerReviewRes = await fetch(`${baseUrl}/api/v1/admin/listings/${draftPropertyId}/review`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: ownerCookie,
    },
    body: JSON.stringify({
      decision: 'APPROVED',
      reason: 'I am the owner, please approve my listing.',
    }),
  });
  assert.strictEqual(ownerReviewRes.status, 403);
});

test('Moderation Queue - Moderator accesses review queue', async () => {
  const res = await fetch(`${baseUrl}/api/v1/admin/listings?status=PENDING_REVIEW`, {
    headers: { Cookie: moderatorCookie },
  });

  assert.strictEqual(res.status, 200);
  const json = await res.json();
  assert.ok(Array.isArray(json.data));
  assert.ok(json.data.some((p) => p.id === draftPropertyId));
  assert.ok(json.meta.total >= 1);
});

test('Moderation Decision - Requires mandatory reasoned explanation', async () => {
  const res = await fetch(`${baseUrl}/api/v1/admin/listings/${draftPropertyId}/review`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: moderatorCookie,
    },
    body: JSON.stringify({
      decision: 'APPROVED',
      reason: '', // Empty reason should fail
    }),
  });

  assert.strictEqual(res.status, 400);
  const json = await res.json();
  assert.strictEqual(json.error.code, 'VALIDATION_ERROR');
  assert.ok(json.error.details.some((d) => d.field === 'reason'));
});

test('Moderation Decision - Successfully approves listing with audit log and notification', async () => {
  const reasonText = 'Verified RERA compliance and verified seller documentation.';
  const notesText = 'All khata documents inspected and confirmed.';

  const res = await fetch(`${baseUrl}/api/v1/admin/listings/${draftPropertyId}/review`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: moderatorCookie,
    },
    body: JSON.stringify({
      decision: 'APPROVED',
      reason: reasonText,
      notes: notesText,
    }),
  });

  assert.strictEqual(res.status, 200);
  const json = await res.json();
  assert.strictEqual(json.data.property.status, 'PUBLISHED');
  assert.strictEqual(json.data.review.decision, 'APPROVED');
  assert.strictEqual(json.data.review.reason, reasonText);

  // 1. Verify property is now PUBLISHED in database
  const propertyInDb = await prisma.property.findUnique({ where: { id: draftPropertyId } });
  assert.strictEqual(propertyInDb.status, 'PUBLISHED');

  // 2. Verify append-only AuditLog record exists
  const auditEntry = await prisma.auditLog.findFirst({
    where: {
      action: 'PROPERTY_MODERATION',
      entityId: draftPropertyId,
    },
    orderBy: { createdAt: 'desc' },
  });
  assert.ok(auditEntry);
  assert.strictEqual(auditEntry.entityType, 'PROPERTY');
  const metadata = JSON.parse(auditEntry.metadataJson);
  assert.strictEqual(metadata.decision, 'APPROVED');
  assert.strictEqual(metadata.reason, reasonText);

  // 3. Verify notification dispatched to property owner
  const ownerNotif = await prisma.notification.findFirst({
    where: {
      userId: propertyInDb.ownerId,
      type: 'LISTING',
    },
    orderBy: { createdAt: 'desc' },
  });
  assert.ok(ownerNotif);
  assert.ok(ownerNotif.message.includes('APPROVED'));
});

test('Report System - User submits listing report and moderator resolves it', async () => {
  // 1. Buyer files abuse report on property
  const reportRes = await fetch(`${baseUrl}/api/v1/properties/${draftPropertyId}/report`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: buyerCookie,
    },
    body: JSON.stringify({
      reasonCategory: 'PRICE_MISMATCH',
      description: 'Price quoted in description differs from actual listing price.',
    }),
  });

  assert.strictEqual(reportRes.status, 201);
  const reportJson = await reportRes.json();
  const reportId = reportJson.data.report.id;
  assert.ok(reportId);
  assert.strictEqual(reportJson.data.report.reasonCategory, 'PRICE_MISMATCH');

  // 2. Moderator retrieves reports desk
  const modReportsRes = await fetch(`${baseUrl}/api/v1/admin/reports`, {
    headers: { Cookie: moderatorCookie },
  });
  assert.strictEqual(modReportsRes.status, 200);
  const modReportsJson = await modReportsRes.json();
  assert.ok(Array.isArray(modReportsJson.data));
  assert.ok(modReportsJson.data.some((r) => r.id === reportId));

  // 3. Moderator resolves the report
  const resolveRes = await fetch(`${baseUrl}/api/v1/admin/reports/${reportId}/resolve`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: moderatorCookie,
    },
    body: JSON.stringify({
      resolved: true,
      notes: 'Contacted owner to align pricing details.',
    }),
  });
  assert.strictEqual(resolveRes.status, 200);
  const resolveJson = await resolveRes.json();
  assert.strictEqual(resolveJson.data.report.resolved, true);
});

test('Audit Trail - Admin inspects system audit logs', async () => {
  const res = await fetch(`${baseUrl}/api/v1/admin/audit-logs`, {
    headers: { Cookie: adminCookie },
  });

  assert.strictEqual(res.status, 200);
  const json = await res.json();
  assert.ok(Array.isArray(json.data));
  assert.ok(json.data.length >= 2); // At least moderation review and report events
  assert.ok(json.data.some((a) => a.action === 'PROPERTY_MODERATION'));
  assert.ok(json.data.some((a) => a.action === 'REPORT_FILED'));
});
