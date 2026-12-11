// Enquiries Routes
const express = require('express');
const enquiriesController = require('./enquiries.controller');
const { authenticate, requireAuth } = require('../../middleware/auth');

const router = express.Router();

router.patch('/:id/status', authenticate, requireAuth, (req, res, next) =>
  enquiriesController.updateStatus(req, res, next)
);

module.exports = router;
