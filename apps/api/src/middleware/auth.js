const authService = require('../modules/auth/auth.service');
const { AppError } = require('./error-handler');
const config = require('../config');

const SESSION_COOKIE_NAME = 'bp_session';

/**
 * Returns cookie options matching production vs development environments.
 */
function getCookieOptions() {
  return {
    httpOnly: true,
    secure: config.IS_PRODUCTION,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}

/**
 * Middleware that extracts and resolves session from secure cookie.
 * Attaches req.user and req.session if valid.
 */
async function authenticate(req, _res, next) {
  try {
    const rawToken = req.cookies[SESSION_COOKIE_NAME];
    if (!rawToken) {
      req.user = null;
      req.session = null;
      return next();
    }

    const sessionData = await authService.getSessionUser(rawToken);
    if (!sessionData) {
      req.user = null;
      req.session = null;
      return next();
    }

    req.user = sessionData.user;
    req.session = sessionData.session;
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Guard that requires an active authenticated session.
 */
function requireAuth(req, _res, next) {
  if (!req.user) {
    return next(
      new AppError(
        401,
        'UNAUTHENTICATED',
        'Authentication required to access this resource. Please sign in.'
      )
    );
  }
  return next();
}

/**
 * Guard that restricts access to specific user roles.
 */
function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError(
          401,
          'UNAUTHENTICATED',
          'Authentication required to access this resource.'
        )
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          403,
          'FORBIDDEN',
          'You do not have permission to perform this action.'
        )
      );
    }

    return next();
  };
}

module.exports = {
  SESSION_COOKIE_NAME,
  getCookieOptions,
  authenticate,
  requireAuth,
  requireRole,
};
