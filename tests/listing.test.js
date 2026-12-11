const test = require('node:test');
const assert = require('node:assert');
const app = require('../apps/api/src/app');
const prisma = require('../apps/api/src/db/client');

let server;
let baseUrl;
let ownerCookie;
let buyerCookie;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  // Register Owner
  const ownerRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `owner_${Date.now()}@test.local`,
      password: 'OwnerPassword123!',
      displayName: 'Test Owner',
      role: 'OWNER',
    }),
  });
  const ownerSetCookie = ownerRes.headers.get('set-cookie');
  ownerCookie = ownerSetCookie.split(';')[0];

  // Register Buyer
  const buyerRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `buyer_${Date.now()}@test.local`,
      password: 'BuyerPassword123!',
      displayName: 'Test Buyer',
      role: 'BUYER_TENANT',
    }),
  });
  const buyerSetCookie = buyerRes.headers.get('set-cookie');
  buyerCookie = buyerSetCookie.split(';')[0];
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await prisma.$disconnect();
});

test('Listing API - Rejects unauthenticated creation attempt', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Unauthorized Flat',
      purpose: 'SALE',
      category: 'APARTMENT',
      price: 5000000,
    }),
  });

  assert.strictEqual(res.status, 401);
  const data = await res.json();
  assert.strictEqual(data.error.code, 'UNAUTHENTICATED');
});

test('Listing API - Role guard rejects BUYER_TENANT creating property', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: buyerCookie,
    },
    body: JSON.stringify({
      title: 'Buyer trying to list',
      purpose: 'SALE',
      category: 'APARTMENT',
      price: 5000000,
      builtUpArea: 1000,
      address: {
        state: 'Karnataka',
        city: 'Bengaluru',
        locality: 'Indiranagar',
        pincode: '560038',
      },
    }),
  });

  assert.strictEqual(res.status, 403);
  const data = await res.json();
  assert.strictEqual(data.error.code, 'FORBIDDEN');
});

test('Listing API - Owner successfully creates DRAFT, submits for review, and pauses', async () => {
  // 1. Create Draft
  const createRes = await fetch(`${baseUrl}/api/v1/properties`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: ownerCookie,
    },
    body: JSON.stringify({
      title: 'Scenic 2 BHK Apartment in Indiranagar',
      description: 'Modern spacious apartment with natural lighting and dedicated parking.',
      purpose: 'SALE',
      category: 'APARTMENT',
      price: 9500000,
      builtUpArea: 1200,
      areaUnit: 'SQ_FT',
      address: {
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        city: 'Bengaluru',
        locality: 'Indiranagar',
        pincode: '560038',
        showExactLocation: false,
      },
      features: {
        bedrooms: 2,
        bathrooms: 2,
        parkingSpaces: 1,
        facing: 'EAST',
      },
    }),
  });

  assert.strictEqual(createRes.status, 201);
  const created = await createRes.json();
  assert.ok(created.data.id);
  assert.strictEqual(created.data.status, 'DRAFT');
  assert.ok(created.data.slug.includes('scenic-2-bhk'));

  const propertyId = created.data.id;

  // 2. Submit for Review
  const submitRes = await fetch(`${baseUrl}/api/v1/properties/${propertyId}/submit`, {
    method: 'POST',
    headers: { Cookie: ownerCookie },
  });

  assert.strictEqual(submitRes.status, 200);
  const submitted = await submitRes.json();
  assert.strictEqual(submitted.data.status, 'PENDING_REVIEW');

  // 3. IDOR Check: Buyer cannot mutate or submit Owner's listing
  const idorRes = await fetch(`${baseUrl}/api/v1/properties/${propertyId}/submit`, {
    method: 'POST',
    headers: { Cookie: buyerCookie },
  });
  assert.strictEqual(idorRes.status, 403);
  const idorData = await idorRes.json();
  assert.strictEqual(idorData.error.code, 'FORBIDDEN');

  // 4. Fetch Owner's list of properties
  const myPropsRes = await fetch(`${baseUrl}/api/v1/properties/mine`, {
    headers: { Cookie: ownerCookie },
  });
  assert.strictEqual(myPropsRes.status, 200);
  const myProps = await myPropsRes.json();
  assert.ok(myProps.data.some((p) => p.id === propertyId));
});

test('Listing API - Validates and records official Land Proof (Patta / Chitta number & registered name)', async () => {
  // 1. Missing registered name when landProofNumber is provided
  const invalidRes = await fetch(`${baseUrl}/api/v1/properties`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: ownerCookie,
    },
    body: JSON.stringify({
      title: 'Agricultural Land near Coimbatore Highway',
      purpose: 'SALE',
      category: 'LAND_AGRICULTURAL',
      price: 18000000,
      plotArea: 2.5,
      areaUnit: 'ACRE',
      landProofType: 'PATTA',
      landProofNumber: 'TN-CBE-1428',
      // registeredOwnerName missing
      address: {
        state: 'Tamil Nadu',
        district: 'Coimbatore',
        city: 'Coimbatore',
        locality: 'Pollachi Road',
        pincode: '641021',
      },
    }),
  });

  assert.strictEqual(invalidRes.status, 400);
  const invalidData = await invalidRes.json();
  assert.strictEqual(invalidData.error.code, 'VALIDATION_ERROR');

  // 2. Successful creation with Patta number and registered owner name
  const validRes = await fetch(`${baseUrl}/api/v1/properties`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: ownerCookie,
    },
    body: JSON.stringify({
      title: 'Agricultural Land near Coimbatore Highway',
      purpose: 'SALE',
      category: 'LAND_AGRICULTURAL',
      price: 18000000,
      plotArea: 2.5,
      areaUnit: 'ACRE',
      landProofType: 'PATTA',
      landProofNumber: 'TN-CBE-1428',
      registeredOwnerName: 'K. Rajagopalan',
      address: {
        state: 'Tamil Nadu',
        district: 'Coimbatore',
        city: 'Coimbatore',
        locality: 'Pollachi Road',
        pincode: '641021',
      },
    }),
  });

  assert.strictEqual(validRes.status, 201);
  const validData = await validRes.json();
  assert.strictEqual(validData.data.landProofType, 'PATTA');
  assert.strictEqual(validData.data.landProofNumber, 'TN-CBE-1428');
  assert.strictEqual(validData.data.registeredOwnerName, 'K. Rajagopalan');
});
