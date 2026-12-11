const authService = require('./auth.service');
const { validateRegisterInput, validateLoginInput } = require('./auth.validation');
const { serializeUser } = require('./auth.serializer');
const { SESSION_COOKIE_NAME, getCookieOptions } = require('../../middleware/auth');

class AuthController {
  async register(req, res, next) {
    try {
      const validated = validateRegisterInput(req.body);
      const { user, sessionToken } = await authService.register(validated);

      res.cookie(SESSION_COOKIE_NAME, sessionToken, getCookieOptions());

      return res.status(201).json({
        data: {
          user: serializeUser(user),
        },
        meta: {
          message: 'Account registered successfully.',
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async login(req, res, next) {
    try {
      const validated = validateLoginInput(req.body);
      const { user, sessionToken } = await authService.login(validated);

      res.cookie(SESSION_COOKIE_NAME, sessionToken, getCookieOptions());

      return res.status(200).json({
        data: {
          user: serializeUser(user),
        },
        meta: {
          message: 'Signed in successfully.',
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async logout(req, res, next) {
    try {
      const rawToken = req.cookies[SESSION_COOKIE_NAME];
      if (rawToken) {
        await authService.logout(rawToken);
      }

      res.clearCookie(SESSION_COOKIE_NAME, {
        path: '/',
        httpOnly: true,
      });

      return res.status(200).json({
        data: {
          message: 'Signed out successfully.',
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async me(req, res) {
    return res.status(200).json({
      data: {
        user: serializeUser(req.user),
      },
    });
  }

  async sendOtp(req, res, next) {
    try {
      const { validateSendOtpInput } = require('./auth.validation');
      const { phone } = validateSendOtpInput(req.body);
      const result = await authService.sendOtp(phone);

      return res.status(200).json({
        data: result,
        meta: {
          message: 'Verification OTP sent successfully.',
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async verifyOtp(req, res, next) {
    try {
      const { validateVerifyOtpInput } = require('./auth.validation');
      const validated = validateVerifyOtpInput(req.body);
      const { user, sessionToken, isNewUser, profileCompleted } =
        await authService.verifyOtp(validated);

      res.cookie(SESSION_COOKIE_NAME, sessionToken, getCookieOptions());

      return res.status(200).json({
        data: {
          user: serializeUser(user),
          isNewUser,
          profileCompleted,
        },
        meta: {
          message: 'Phone verified and authenticated successfully.',
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async completeProfile(req, res, next) {
    try {
      const { validateCompleteProfileInput } = require('./auth.validation');
      const validated = validateCompleteProfileInput(req.body);
      const updatedUser = await authService.completeProfile(req.user.id, validated);

      return res.status(200).json({
        data: {
          user: serializeUser(updatedUser),
        },
        meta: {
          message: 'Profile completed successfully.',
        },
      });
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new AuthController();
