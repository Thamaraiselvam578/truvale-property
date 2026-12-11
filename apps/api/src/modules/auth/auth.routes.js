const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('./auth.controller');
const { authenticate, requireAuth } = require('../../middleware/auth');
const config = require('../../config');

const router = express.Router();

// Rate limiter for authentication endpoints: max 20 requests per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.NODE_ENV === 'test' ? 1000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many authentication attempts. Please try again after 15 minutes.',
    },
  },
});

router.post('/register', authLimiter, (req, res, next) => authController.register(req, res, next));
router.post('/login', authLimiter, (req, res, next) => authController.login(req, res, next));
router.post('/logout', authenticate, requireAuth, (req, res, next) =>
  authController.logout(req, res, next)
);
router.get('/me', authenticate, requireAuth, (req, res) => authController.me(req, res));

// Truevale Mobile + OTP Authentication & Profile Wizard routes
router.post('/otp/send', authLimiter, (req, res, next) => authController.sendOtp(req, res, next));
router.post('/otp/verify', authLimiter, (req, res, next) => authController.verifyOtp(req, res, next));
router.post('/complete-profile', authenticate, requireAuth, (req, res, next) =>
  authController.completeProfile(req, res, next)
);

module.exports = router;
