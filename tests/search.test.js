const test = require('node:test');
const assert = require('node:assert');
const app = require('../apps/api/src/app');
const prisma = require('../apps/api/src/db/client');

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await prisma.$disconnect();
});

test('Search API - Returns all published demo properties with pagination metadata', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties`);
  assert.strictEqual(res.status, 200);
  const data = await res.json();

  assert.ok(Array.isArray(data.data));
  assert.ok(data.data.length >= 3);
  assert.ok(data.meta.total >= 3);
  assert.strictEqual(data.meta.page, 1);
  assert.strictEqual(data.meta.limit, 12);
  assert.ok(data.meta.totalPages >= 1);

  // Verify safe structure
  const prop = data.data[0];
  assert.ok(prop.id);
  assert.ok(prop.slug);
  assert.ok(prop.title);
  assert.strictEqual(typeof prop.price, 'number');
  assert.ok(prop.address);
});

test('Search API - Filter by city returns only matching city listings', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties?city=Bengaluru`);
  assert.strictEqual(res.status, 200);
  const data = await res.json();

  assert.ok(data.data.length >= 1);
  assert.ok(data.data.every((p) => p.address.city.toLowerCase().includes('bengaluru')));
  assert.ok(!data.data.some((p) => p.address.city === 'Chennai'));
});

test('Search API - Filter by purpose returns only matching purpose', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties?purpose=RENT`);
  assert.strictEqual(res.status, 200);
  const data = await res.json();

  assert.ok(data.data.length >= 1);
  assert.ok(data.data.every((p) => p.purpose === 'RENT'));
});

test('Search API - Filter by category returns only matching category', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties?category=PLOT_RESIDENTIAL`);
  assert.strictEqual(res.status, 200);
  const data = await res.json();

  assert.ok(data.data.length >= 1);
  assert.ok(data.data.every((p) => p.category === 'PLOT_RESIDENTIAL'));
});

test('Search API - Filter by price boundaries', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties?minPrice=10000000`);
  assert.strictEqual(res.status, 200);
  const data = await res.json();

  assert.ok(data.data.length >= 1);
  assert.ok(data.data.every((p) => p.price >= 10000000));
});

test('Search API - Sort by price ascending', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties?sort=price_asc`);
  assert.strictEqual(res.status, 200);
  const data = await res.json();

  for (let i = 1; i < data.data.length; i++) {
    assert.ok(data.data[i].price >= data.data[i - 1].price);
  }
});

test('Search API - Fetch single property by slug', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties/spacious-3bhk-apartment-whitefield-bengaluru-demo`);
  assert.strictEqual(res.status, 200);
  const data = await res.json();

  assert.strictEqual(data.data.slug, 'spacious-3bhk-apartment-whitefield-bengaluru-demo');
  assert.strictEqual(data.data.purpose, 'SALE');
  assert.strictEqual(data.data.category, 'APARTMENT');
  assert.ok(data.data.features.bedrooms === 3);
  assert.ok(data.data.reraReference);
});

test('Search API - 404 on unknown slug', async () => {
  const res = await fetch(`${baseUrl}/api/v1/properties/non-existent-property-slug-12345`);
  assert.strictEqual(res.status, 404);
  const data = await res.json();
  assert.strictEqual(data.error.code, 'NOT_FOUND');
});

test('Search API - Validation errors on invalid parameters', async () => {
  // Invalid purpose
  const invalidPurpose = await fetch(`${baseUrl}/api/v1/properties?purpose=INVALID`);
  assert.strictEqual(invalidPurpose.status, 400);

  // minPrice greater than maxPrice
  const invalidPriceRange = await fetch(`${baseUrl}/api/v1/properties?minPrice=5000&maxPrice=1000`);
  assert.strictEqual(invalidPriceRange.status, 400);
  const data = await invalidPriceRange.json();
  assert.strictEqual(data.error.code, 'VALIDATION_ERROR');
});
