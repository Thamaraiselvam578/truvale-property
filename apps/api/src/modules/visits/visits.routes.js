// Visits Routes
const express = require('express');
const visitsController = require('./visits.controller');
const { authenticate, requireAuth } = require('../../middleware/auth');

const router = express.Router();

router.patch('/:id/respond', authenticate, requireAuth, (req, res, next) =>
  visitsController.respond(req, res, next)
);

module.exports = router;
