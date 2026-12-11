// Moderation & Admin Routes (/api/v1/admin)
const express = require('express');
const moderationController = require('./moderation.controller');
const { authenticate, requireAuth, requireRole } = require('../../middleware/auth');
const { UserRole } = require('../../constants/enums');

const router = express.Router();

// All /api/v1/admin/* routes require authentication and MODERATOR or ADMIN role
router.use(authenticate, requireAuth, requireRole(UserRole.MODERATOR, UserRole.ADMIN));

// Listing Moderation Queue & Review
router.get('/listings', (req, res, next) => moderationController.listAdminProperties(req, res, next));
router.get('/listings/:id', (req, res, next) => moderationController.getAdminPropertyDetail(req, res, next));
router.post('/listings/:id/review', (req, res, next) => moderationController.reviewListing(req, res, next));

// Abuse Reports Desk
router.get('/reports', (req, res, next) => moderationController.listReports(req, res, next));
router.patch('/reports/:id/resolve', (req, res, next) => moderationController.resolveReport(req, res, next));

// Append-only Audit Logs
router.get('/audit-logs', (req, res, next) => moderationController.listAuditLogs(req, res, next));

module.exports = router;
