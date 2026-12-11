// Moderation Controller
const moderationService = require('./moderation.service');
const {
  validateReviewDecision,
  validateReportInput,
  validateResolveReport,
} = require('./moderation.validation');

async function reviewListing(req, res, next) {
  try {
    const { id } = req.params;
    const validatedData = validateReviewDecision(req.body);
    const ipAddress = req.ip || req.connection?.remoteAddress || null;

    const result = await moderationService.reviewListing(id, req.user.id, validatedData, ipAddress);

    return res.json({
      data: result,
      meta: { message: `Listing decision recorded as ${validatedData.decision}.` },
    });
  } catch (err) {
    return next(err);
  }
}

async function listAdminProperties(req, res, next) {
  try {
    const result = await moderationService.getAdminListings(req.query);
    return res.json({
      data: result.properties,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getAdminPropertyDetail(req, res, next) {
  try {
    const property = await moderationService.getListingDetailForAdmin(req.params.id);
    return res.json({ data: property });
  } catch (err) {
    return next(err);
  }
}

async function submitReport(req, res, next) {
  try {
    const { id } = req.params;
    const validatedData = validateReportInput(req.body);
    const ipAddress = req.ip || req.connection?.remoteAddress || null;
    const reporterId = req.user ? req.user.id : null;

    const report = await moderationService.submitReport(id, reporterId, validatedData, ipAddress);

    return res.status(201).json({
      data: { report },
      meta: { message: 'Report submitted. Our moderation desk will audit this listing within 24 hours.' },
    });
  } catch (err) {
    return next(err);
  }
}

async function listReports(req, res, next) {
  try {
    const result = await moderationService.getReports(req.query);
    return res.json({
      data: result.reports,
      meta: { total: result.total },
    });
  } catch (err) {
    return next(err);
  }
}

async function resolveReport(req, res, next) {
  try {
    const { id } = req.params;
    const validatedData = validateResolveReport(req.body);
    const ipAddress = req.ip || req.connection?.remoteAddress || null;

    const report = await moderationService.resolveReport(id, req.user.id, validatedData, ipAddress);

    return res.json({
      data: { report },
      meta: { message: 'Report status updated successfully.' },
    });
  } catch (err) {
    return next(err);
  }
}

async function listAuditLogs(req, res, next) {
  try {
    const result = await moderationService.getAuditLogs(req.query);
    return res.json({
      data: result.auditLogs,
      meta: { total: result.total },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  reviewListing,
  listAdminProperties,
  getAdminPropertyDetail,
  submitReport,
  listReports,
  resolveReport,
  listAuditLogs,
};
