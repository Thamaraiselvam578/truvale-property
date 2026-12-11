const express = require('express');
const propertiesController = require('./properties.controller');
const enquiriesController = require('../enquiries/enquiries.controller');
const savedController = require('../saved/saved.controller');
const visitsController = require('../visits/visits.controller');
const moderationController = require('../moderation/moderation.controller');
const { authenticate, requireAuth, requireRole } = require('../../middleware/auth');
const { UserRole } = require('../../constants/enums');

const router = express.Router();

// Public routes
router.get('/', (req, res, next) => propertiesController.list(req, res, next));
router.get('/mine', authenticate, requireAuth, (req, res, next) =>
  propertiesController.myProperties(req, res, next)
);
router.get('/:slug', (req, res, next) => propertiesController.getBySlug(req, res, next));

// Secure Land Owner Contact info (triggers OTP Wall if unauthenticated)
router.get('/:id/contact', authenticate, requireAuth, (req, res, next) =>
  propertiesController.getOwnerContact(req, res, next)
);

// Enquiries (public or authenticated)
router.post('/:id/enquiries', authenticate, (req, res, next) =>
  enquiriesController.create(req, res, next)
);

// Report listing (public or authenticated)
router.post('/:id/report', authenticate, (req, res, next) =>
  moderationController.submitReport(req, res, next)
);

// Save / Unsave bookmarks
router.post('/:id/save', authenticate, requireAuth, (req, res, next) =>
  savedController.save(req, res, next)
);
router.delete('/:id/save', authenticate, requireAuth, (req, res, next) =>
  savedController.unsave(req, res, next)
);

// Visit scheduling
router.post('/:id/visits', authenticate, requireAuth, (req, res, next) =>
  visitsController.create(req, res, next)
);

// Protected owner/agent/builder routes
router.post(
  '/',
  authenticate,
  requireAuth,
  requireRole(UserRole.OWNER, UserRole.AGENT, UserRole.BUILDER, UserRole.ADMIN),
  (req, res, next) => propertiesController.create(req, res, next)
);

router.post('/:id/submit', authenticate, requireAuth, (req, res, next) =>
  propertiesController.submit(req, res, next)
);

router.post('/:id/pause', authenticate, requireAuth, (req, res, next) =>
  propertiesController.togglePause(req, res, next)
);

module.exports = router;

