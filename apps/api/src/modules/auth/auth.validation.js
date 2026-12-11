// Auth input validation schemas & sanitizers
const { AppError } = require('../../middleware/error-handler');
const { UserRole } = require('../../constants/enums');

// Publicly registerable roles only (MODERATOR and ADMIN must be provisioned internally)
const ALLOWED_REGISTER_ROLES = [
  UserRole.BUYER_TENANT,
  UserRole.OWNER,
  UserRole.AGENT,
  UserRole.BUILDER,
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(\+91)?[6-9]\d{9}$/;

function validateRegisterInput(body) {
  const errors = [];

  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';
  const displayName = (body.displayName || '').trim();
  const role = body.role || UserRole.BUYER_TENANT;
  const phone = body.phone ? body.phone.trim().replace(/[\s-]/g, '') : null;
  const companyName = body.companyName ? body.companyName.trim() : null;
  const reraNumber = body.reraNumber ? body.reraNumber.trim() : null;
  const city = body.city ? body.city.trim() : null;
  const state = body.state ? body.state.trim() : null;

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'A valid email address is required.' });
  }

  if (!password || password.length < 8) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters long.' });
  }

  if (!displayName || displayName.length < 2 || displayName.length > 100) {
    errors.push({ field: 'displayName', message: 'Name must be between 2 and 100 characters.' });
  }

  if (!ALLOWED_REGISTER_ROLES.includes(role)) {
    errors.push({
      field: 'role',
      message: `Role must be one of: ${ALLOWED_REGISTER_ROLES.join(', ')}.`,
    });
  }

  if (phone && !PHONE_REGEX.test(phone)) {
    errors.push({
      field: 'phone',
      message: 'Phone must be a valid 10-digit Indian mobile number (e.g. 9876543210 or +919876543210).',
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid registration details provided.', errors);
  }

  return {
    email,
    password,
    displayName,
    role,
    phone,
    companyName,
    reraNumber,
    city,
    state,
  };
}

function validateLoginInput(body) {
  const errors = [];

  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'A valid email address is required.' });
  }

  if (!password) {
    errors.push({ field: 'password', message: 'Password is required.' });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Email and password are required.', errors);
  }

  return { email, password };
}

function validateSendOtpInput(body) {
  const errors = [];
  let phone = (body.phone || '').trim().replace(/[\s-]/g, '');
  if (phone.startsWith('+91')) {
    phone = phone.slice(3);
  }

  if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
    errors.push({
      field: 'phone',
      message: 'Valid 10-digit Indian mobile number is required (e.g. 9876543210).',
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid mobile number.', errors);
  }

  return { phone: `+91${phone}` };
}

function validateVerifyOtpInput(body) {
  const errors = [];
  let phone = (body.phone || '').trim().replace(/[\s-]/g, '');
  if (phone.startsWith('+91')) {
    phone = phone.slice(3);
  }
  const otp = (body.otp || '').trim();
  const role = body.role || UserRole.BUYER_TENANT;

  if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
    errors.push({
      field: 'phone',
      message: 'Valid 10-digit Indian mobile number is required.',
    });
  }

  if (!otp || !/^\d{6}$/.test(otp)) {
    errors.push({
      field: 'otp',
      message: 'A 6-digit verification code (OTP) is required.',
    });
  }

  if (role && !ALLOWED_REGISTER_ROLES.includes(role)) {
    errors.push({
      field: 'role',
      message: `Role must be one of: ${ALLOWED_REGISTER_ROLES.join(', ')}.`,
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid verification details.', errors);
  }

  return {
    phone: `+91${phone}`,
    otp,
    role,
    firebaseIdToken: body.firebaseIdToken || null,
  };
}

function validateCompleteProfileInput(body) {
  const errors = [];
  const displayName = (body.displayName || '').trim();
  const email = (body.email || '').trim().toLowerCase();
  const addressLine = (body.addressLine || '').trim();
  const city = (body.city || '').trim();
  const state = (body.state || '').trim();
  const pincode = (body.pincode || '').trim();

  if (!displayName || displayName.length < 2) {
    errors.push({ field: 'displayName', message: 'Full name must be at least 2 characters.' });
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'Valid email address is required.' });
  }

  if (!addressLine || addressLine.length < 3) {
    errors.push({ field: 'addressLine', message: 'Address details are required.' });
  }

  if (!city) {
    errors.push({ field: 'city', message: 'City is required.' });
  }

  if (!state) {
    errors.push({ field: 'state', message: 'State is required.' });
  }

  if (!pincode || !/^\d{6}$/.test(pincode)) {
    errors.push({ field: 'pincode', message: 'Valid 6-digit Indian postal code is required.' });
  }

  let idType = body.idType ? String(body.idType).trim().toUpperCase() : null;
  let idNumber = body.idNumber ? String(body.idNumber).trim() : null;

  if (idType || idNumber) {
    if (!['AADHAAR', 'PAN'].includes(idType)) {
      errors.push({ field: 'idType', message: 'Identity type must be either AADHAAR or PAN.' });
    }

    if (idType === 'AADHAAR') {
      const cleanAadhaar = (idNumber || '').replace(/[\s-]/g, '');
      if (!/^\d{12}$/.test(cleanAadhaar)) {
        errors.push({ field: 'idNumber', message: 'Aadhaar number must be a valid 12-digit number.' });
      } else {
        idNumber = `XXXX-XXXX-${cleanAadhaar.slice(8)}`;
      }
    } else if (idType === 'PAN') {
      const cleanPan = (idNumber || '').toUpperCase().replace(/[\s-]/g, '');
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanPan)) {
        errors.push({ field: 'idNumber', message: 'PAN card number must match valid format (e.g. ABCDE1234F).' });
      } else {
        idNumber = cleanPan;
      }
    }
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid profile information.', errors);
  }

  return {
    displayName,
    email,
    addressLine,
    city,
    state,
    pincode,
    idType: idType || 'AADHAAR',
    idNumber: idNumber || null,
    idVerified: Boolean(idNumber),
  };
}

module.exports = {
  validateRegisterInput,
  validateLoginInput,
  validateSendOtpInput,
  validateVerifyOtpInput,
  validateCompleteProfileInput,
  ALLOWED_REGISTER_ROLES,
};
