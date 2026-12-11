// Notifications Routes
const express = require('express');
const notificationsController = require('./notifications.controller');
const { authenticate, requireAuth } = require('../../middleware/auth');

const router = express.Router();

router.use(authenticate, requireAuth);

router.get('/', notificationsController.listForUser);
router.patch('/read-all', notificationsController.markAllRead);
router.patch('/:id/read', notificationsController.markRead);

module.exports = router;
