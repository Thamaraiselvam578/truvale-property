// User Current Profile & Activity Routes (/api/v1/me)
const express = require('express');
const { authenticate, requireAuth } = require('../../middleware/auth');
const enquiriesController = require('../enquiries/enquiries.controller');
const savedController = require('../saved/saved.controller');
const visitsController = require('../visits/visits.controller');
const notificationsController = require('../notifications/notifications.controller');

const router = express.Router();

router.use(authenticate, requireAuth);

// Enquiries (sent & received)
router.get('/enquiries', (req, res, next) => enquiriesController.listForUser(req, res, next));

// Saved properties
router.get('/saved-properties', (req, res, next) => savedController.list(req, res, next));

// Visits (sent & received)
router.get('/visits', (req, res, next) => visitsController.listForUser(req, res, next));

// Notifications
router.get('/notifications', (req, res, next) => notificationsController.listForUser(req, res, next));

module.exports = router;
