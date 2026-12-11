// Enquiries Validation Schema
const { AppError } = require('../../middleware/error-handler');
const { EnquiryStatus } = require('../../constants/enums');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Supports 10-digit Indian mobile numbers with optional +91 or 0 prefix
const INDIAN_PHONE_REGEX = /^(?:\+91|0)?[6-9]\d{9}$/;

function normalizePhone(phone) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

function validateCreateEnquiry(data = {}) {
  const errors = [];

  const name = typeof data.name === 'string' ? data.name.trim() : '';
  if (!name || name.length < 2 || name.length > 100) {
    errors.push({ field: 'name', message: 'Name must be between 2 and 100 characters.' });
  }

  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'A valid email address is required.' });
  }

  const phone = typeof data.phone === 'string' ? data.phone.trim() : '';
  const normalizedPhone = normalizePhone(phone);
  if (!phone || !INDIAN_PHONE_REGEX.test(phone) || normalizedPhone.length !== 10) {
    errors.push({
      field: 'phone',
      message: 'A valid 10-digit Indian mobile number is required (starting with 6-9).',
    });
  }

  const message = typeof data.message === 'string' ? data.message.trim() : '';
  if (message.length > 2000) {
    errors.push({ field: 'message', message: 'Enquiry message must not exceed 2000 characters.' });
  }

  if (data.consentGiven !== true && data.consentGiven !== 'true') {
    errors.push({
      field: 'consentGiven',
      message: 'Explicit consent is required to share your contact details with the property owner.',
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid enquiry submission data.', errors);
  }

  return {
    name,
    email,
    phone: normalizedPhone,
    message: message || 'Hello, I am interested in this property. Please share further details.',
    consentGiven: true,
  };
}

function validateUpdateEnquiryStatus(data = {}) {
  const errors = [];
  const status = typeof data.status === 'string' ? data.status.trim().toUpperCase() : '';

  if (!status || !Object.values(EnquiryStatus).includes(status)) {
    errors.push({
      field: 'status',
      message: `Invalid status. Allowed values: ${Object.values(EnquiryStatus).join(', ')}`,
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid status update data.', errors);
  }

  return { status };
}

module.exports = {
  normalizePhone,
  validateCreateEnquiry,
  validateUpdateEnquiryStatus,
};
