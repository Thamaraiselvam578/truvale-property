// Visits Validation Schema
const { AppError } = require('../../middleware/error-handler');
const { VisitStatus } = require('../../constants/enums');

const ALLOWED_TIME_SLOTS = [
  '10:00 - 12:00',
  '12:00 - 14:00',
  '14:00 - 16:00',
  '16:00 - 18:00',
  '18:00 - 20:00',
];

function validateCreateVisit(data = {}) {
  const errors = [];

  if (!data.visitDate) {
    errors.push({ field: 'visitDate', message: 'A preferred visit date is required.' });
  }

  const visitDate = new Date(data.visitDate);
  if (isNaN(visitDate.getTime())) {
    errors.push({ field: 'visitDate', message: 'Invalid visit date format. Use YYYY-MM-DD or ISO string.' });
  } else {
    // Must be today or future
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const targetDate = new Date(visitDate);
    targetDate.setHours(0, 0, 0, 0);
    if (targetDate < today) {
      errors.push({ field: 'visitDate', message: 'Visit date cannot be in the past.' });
    }
  }

  const timeSlot = typeof data.timeSlot === 'string' ? data.timeSlot.trim() : '';
  if (!timeSlot) {
    errors.push({ field: 'timeSlot', message: 'A preferred time slot is required.' });
  }

  const notes = typeof data.notes === 'string' ? data.notes.trim() : '';
  if (notes.length > 500) {
    errors.push({ field: 'notes', message: 'Notes must not exceed 500 characters.' });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid visit booking request.', errors);
  }

  return {
    visitDate,
    timeSlot,
    notes: notes || null,
  };
}

function validateRespondVisit(data = {}) {
  const errors = [];
  const status = typeof data.status === 'string' ? data.status.trim().toUpperCase() : '';

  if (!status || !Object.values(VisitStatus).includes(status)) {
    errors.push({
      field: 'status',
      message: `Invalid status. Allowed values: ${Object.values(VisitStatus).join(', ')}`,
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid visit response data.', errors);
  }

  return { status };
}

module.exports = {
  ALLOWED_TIME_SLOTS,
  validateCreateVisit,
  validateRespondVisit,
};
