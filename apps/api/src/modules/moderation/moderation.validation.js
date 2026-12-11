// Moderation Validation Schema
const { AppError } = require('../../middleware/error-handler');
const { ModerationDecision, ReportReason } = require('../../constants/enums');

function validateReviewDecision(data = {}) {
  const errors = [];

  const decision = typeof data.decision === 'string' ? data.decision.trim().toUpperCase() : '';
  if (!decision || !Object.values(ModerationDecision).includes(decision)) {
    errors.push({
      field: 'decision',
      message: `Decision must be one of: ${Object.values(ModerationDecision).join(', ')}.`,
    });
  }

  const reason = typeof data.reason === 'string' ? data.reason.trim() : '';
  if (!reason || reason.length < 5 || reason.length > 1000) {
    errors.push({
      field: 'reason',
      message: 'A clear, reasoned explanation is required (between 5 and 1000 characters).',
    });
  }

  const notes = typeof data.notes === 'string' ? data.notes.trim() : '';
  if (notes.length > 2000) {
    errors.push({
      field: 'notes',
      message: 'Internal review notes must not exceed 2000 characters.',
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid moderation decision details.', errors);
  }

  return {
    decision,
    reason,
    notes: notes || null,
  };
}

function validateReportInput(data = {}) {
  const errors = [];

  const reasonCategory = typeof data.reasonCategory === 'string' ? data.reasonCategory.trim().toUpperCase() : '';
  if (!reasonCategory || !Object.values(ReportReason).includes(reasonCategory)) {
    errors.push({
      field: 'reasonCategory',
      message: `Reason category must be one of: ${Object.values(ReportReason).join(', ')}.`,
    });
  }

  const description = typeof data.description === 'string' ? data.description.trim() : '';
  if (description.length > 2000) {
    errors.push({
      field: 'description',
      message: 'Description must not exceed 2000 characters.',
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid report submission.', errors);
  }

  return {
    reasonCategory,
    description: description || 'Report filed by user.',
  };
}

function validateResolveReport(data = {}) {
  const errors = [];

  const resolved = data.resolved !== false; // defaults to true
  const notes = typeof data.notes === 'string' ? data.notes.trim() : '';

  if (notes.length > 2000) {
    errors.push({
      field: 'notes',
      message: 'Resolution notes must not exceed 2000 characters.',
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid resolution data.', errors);
  }

  return {
    resolved,
    notes: notes || null,
  };
}

module.exports = {
  validateReviewDecision,
  validateReportInput,
  validateResolveReport,
};
