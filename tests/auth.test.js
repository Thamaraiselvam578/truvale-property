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

test('Auth API - Validation error on invalid register payload', async () => {
  const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'not-an-email',
      password: '123',
    }),
  });

  assert.strictEqual(res.status, 400);
  const data = await res.json();
  assert.strictEqual(data.error.code, 'VALIDATION_ERROR');
  assert.ok(data.error.details.length >= 2);
});

test('Auth API - Reject elevated role on public registration', async () => {
  const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'hacker@example.com',
      password: 'StrongPassword123',
      displayName: 'Hacker',
      role: 'ADMIN',
    }),
  });

  assert.strictEqual(res.status, 400);
  const data = await res.json();
  assert.strictEqual(data.error.code, 'VALIDATION_ERROR');
  assert.ok(data.error.details.some((d) => d.field === 'role'));
});

test('Auth API - Complete Register, Login, Me, and Logout cycle', async () => {
  const testEmail = `testuser_${Date.now()}@bharatproperty.test`;
  const testPhone = `+9198765${Math.floor(10000 + Math.random() * 90000)}`;
  const testPassword = 'SecurePassword123!';

  // 1. Register
  const regRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testEmail,
      password: testPassword,
      displayName: 'Arun Kumar',
      role: 'OWNER',
      phone: testPhone,
      city: 'Bengaluru',
      state: 'Karnataka',
    }),
  });

  assert.strictEqual(regRes.status, 201);
  const regBody = await regRes.json();
  assert.strictEqual(regBody.data.user.email, testEmail);
  assert.strictEqual(regBody.data.user.role, 'OWNER');
  assert.strictEqual(regBody.data.user.profile.displayName, 'Arun Kumar');
  assert.strictEqual(regBody.data.user.passwordHash, undefined); // Ensure passwordHash is never leaked

  // Extract session cookie from Set-Cookie header
  const setCookie = regRes.headers.get('set-cookie');
  assert.ok(setCookie, 'Expected Set-Cookie header on register');
  const sessionCookie = setCookie.split(';')[0]; // bp_session=...

  // 2. Fetch /me using the session cookie
  const meRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
    headers: { Cookie: sessionCookie },
  });

  assert.strictEqual(meRes.status, 200);
  const meBody = await meRes.json();
  assert.strictEqual(meBody.data.user.email, testEmail);
  assert.strictEqual(meBody.data.user.role, 'OWNER');

  // 3. Prevent duplicate email registration
  const dupRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testEmail,
      password: testPassword,
      displayName: 'Duplicate Arun',
    }),
  });
  assert.strictEqual(dupRes.status, 409);
  const dupBody = await dupRes.json();
  assert.strictEqual(dupBody.error.code, 'CONFLICT');

  // 4. Logout
  const logoutRes = await fetch(`${baseUrl}/api/v1/auth/logout`, {
    method: 'POST',
    headers: { Cookie: sessionCookie },
  });
  assert.strictEqual(logoutRes.status, 200);

  // 5. Verify /me now fails after logout
  const postLogoutMeRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
    headers: { Cookie: sessionCookie },
  });
  assert.strictEqual(postLogoutMeRes.status, 401);

  // 6. Login again
  const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testEmail,
      password: testPassword,
    }),
  });
  assert.strictEqual(loginRes.status, 200);
  const loginBody = await loginRes.json();
  assert.strictEqual(loginBody.data.user.email, testEmail);
});

test('Auth API - Unauthenticated access denied to protected endpoint', async () => {
  const res = await fetch(`${baseUrl}/api/v1/auth/me`);
  assert.strictEqual(res.status, 401);
  const data = await res.json();
  assert.strictEqual(data.error.code, 'UNAUTHENTICATED');
});

test('Auth API - Reject login with invalid password', async () => {
  const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'buyer.demo@bharatproperty.local',
      password: 'IncorrectPassword',
    }),
  });

  assert.strictEqual(res.status, 401);
  const data = await res.json();
  assert.strictEqual(data.error.code, 'INVALID_CREDENTIALS');
});

test('Auth Middleware - requireRole permits authorized role and rejects unauthorized role', () => {
  const { requireRole } = require('../apps/api/src/middleware/auth');
  const adminGuard = requireRole('ADMIN');

  let errorCaptured = null;
  const mockReqBuyer = { user: { role: 'BUYER_TENANT' } };
  adminGuard(mockReqBuyer, {}, (err) => {
    errorCaptured = err;
  });
  assert.ok(errorCaptured);
  assert.strictEqual(errorCaptured.statusCode, 403);
  assert.strictEqual(errorCaptured.code, 'FORBIDDEN');

  let nextCalled = false;
  const mockReqAdmin = { user: { role: 'ADMIN' } };
  adminGuard(mockReqAdmin, {}, (err) => {
    assert.strictEqual(err, undefined);
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, true);
});

test('Auth API - OTP dispatch, verify, and complete profile wizard', async () => {
  const testPhone = `98${Math.floor(10000000 + Math.random() * 90000000)}`;

  // 1. Send OTP
  const sendRes = await fetch(`${baseUrl}/api/v1/auth/otp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: testPhone }),
  });
  assert.strictEqual(sendRes.status, 200);
  const sendData = await sendRes.json();
  assert.strictEqual(sendData.data.phone, `+91${testPhone}`);
  assert.ok(sendData.data.otp);
  assert.strictEqual(sendData.data.otp.length, 6);

  // 2. Verify OTP with the actual generated code
  const verifyRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone: testPhone,
      otp: sendData.data.otp,
      role: 'OWNER',
    }),
  });
  assert.strictEqual(verifyRes.status, 200);
  const verifyData = await verifyRes.json();
  assert.ok(verifyData.data.user);
  assert.strictEqual(verifyData.data.user.role, 'OWNER');
  assert.strictEqual(verifyData.data.user.profile.profileCompleted, false);

  const cookieHeader = verifyRes.headers.get('set-cookie');
  assert.ok(cookieHeader);

  // 3. Complete Profile Wizard with Aadhaar Verification
  const profileRes = await fetch(`${baseUrl}/api/v1/auth/complete-profile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookieHeader,
    },
    body: JSON.stringify({
      displayName: 'Srihari Venkatesh',
      email: `srihari_${testPhone}@truevale.in`,
      addressLine: 'Plot 42, Green Glen Layout, Bellandur',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560103',
      idType: 'AADHAAR',
      idNumber: '999988887777',
    }),
  });
  assert.strictEqual(profileRes.status, 200);
  const profileData = await profileRes.json();
  assert.strictEqual(profileData.data.user.profile.profileCompleted, true);
  assert.strictEqual(profileData.data.user.profile.displayName, 'Srihari Venkatesh');
  assert.strictEqual(profileData.data.user.profile.idType, 'AADHAAR');
  assert.strictEqual(profileData.data.user.profile.idNumber, 'XXXX-XXXX-7777');
  assert.strictEqual(profileData.data.user.profile.idVerified, true);
  assert.strictEqual(profileData.data.user.profile.addressLine, 'Plot 42, Green Glen Layout, Bellandur');
  assert.strictEqual(profileData.data.user.profile.pincode, '560103');
});

test('Auth API - Complete Onboarding with PAN Card verification', async () => {
  const panPhone = `+9198${Math.floor(10000000 + Math.random() * 90000000)}`;
  const sendRes = await fetch(`${baseUrl}/api/v1/auth/otp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: panPhone }),
  });
  const sendData = await sendRes.json();

  const verifyRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone: panPhone,
      otp: sendData.data.otp,
      role: 'BUYER_TENANT',
    }),
  });
  const cookieHeader = verifyRes.headers.get('set-cookie');

  const profileRes = await fetch(`${baseUrl}/api/v1/auth/complete-profile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookieHeader,
    },
    body: JSON.stringify({
      displayName: 'Anita Narayanan',
      email: `anita_${Date.now()}@truevale.in`,
      addressLine: '12th Cross, Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      idType: 'PAN',
      idNumber: 'ABCDE1234F',
    }),
  });
  assert.strictEqual(profileRes.status, 200);
  const profileData = await profileRes.json();
  assert.strictEqual(profileData.data.user.profile.profileCompleted, true);
  assert.strictEqual(profileData.data.user.profile.idType, 'PAN');
  assert.strictEqual(profileData.data.user.profile.idNumber, 'ABCDE1234F');
  assert.strictEqual(profileData.data.user.profile.idVerified, true);
});

test('Auth API - OTP Wall: Unauthenticated contact fetch fails, authenticated fetch unlocks owner details', async () => {
  // Ensure an owner user and active property exist
  let property = await prisma.property.findFirst({
    where: { status: 'ACTIVE' },
  });

  if (!property) {
    const owner = await prisma.user.create({
      data: {
        email: `landowner_${Date.now()}@truevale.in`,
        phone: '+919988776655',
        passwordHash: 'dummyhash',
        role: 'OWNER',
        status: 'ACTIVE',
        profile: {
          create: {
            displayName: 'Ramesh Patel',
            city: 'Ahmedabad',
            profileCompleted: true,
          },
        },
      },
    });

    property = await prisma.property.create({
      data: {
        slug: `prime-agricultural-land-${Date.now()}`,
        title: 'Prime Agricultural Land',
        description: 'Fertile farmland with direct road access.',
        purpose: 'SALE',
        category: 'AGRICULTURAL_LAND',
        source: 'DIRECT_OWNER',
        status: 'ACTIVE',
        price: 4500000,
        plotArea: 2.5,
        areaUnit: 'ACRE',
        ownerId: owner.id,
      },
    });
  }

  assert.ok(property);

  // Unauthenticated request should be rejected (401)
  const unauthRes = await fetch(`${baseUrl}/api/v1/properties/${property.id}/contact`);
  assert.strictEqual(unauthRes.status, 401);

  // Dispatch OTP and verify buyer to obtain session
  const buyerPhone = `97${Math.floor(10000000 + Math.random() * 90000000)}`;
  const buyerSendRes = await fetch(`${baseUrl}/api/v1/auth/otp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: buyerPhone }),
  });
  assert.strictEqual(buyerSendRes.status, 200);
  const buyerSendData = await buyerSendRes.json();
  const buyerOtp = buyerSendData.data.otp;

  const verifyRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone: buyerPhone,
      otp: buyerOtp,
      role: 'BUYER_TENANT',
    }),
  });
  const cookieHeader = verifyRes.headers.get('set-cookie');

  // Authenticated request unlocks contact details
  const contactRes = await fetch(`${baseUrl}/api/v1/properties/${property.id}/contact`, {
    headers: { Cookie: cookieHeader },
  });
  assert.strictEqual(contactRes.status, 200);
  const contactData = await contactRes.json();
  assert.strictEqual(contactData.data.contact.unlocked, true);
  assert.ok(contactData.data.contact.ownerName);
  assert.ok(contactData.data.contact.phone);
});

