// Centralized error handling middleware.

/**
 * 404 handler — catches requests that matched no route.
 */
function notFoundHandler(req, res, _next) {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Cannot ${req.method} ${req.originalUrl}`,
    },
  });
}

/**
 * Global error handler.
 * Express identifies this as an error handler by the 4-argument signature.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  // Log the error (request ID would be added when structured logging is set up)
  console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err.message);

  // Known operational errors can set statusCode
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';

  const response = {
    error: {
      code,
      message: err.isOperational ? err.message : 'An unexpected error occurred',
    },
  };

  // Include validation details if present
  if (err.details) {
    response.error.details = err.details;
  }

  // Never leak stack traces in production
  if (process.env.NODE_ENV !== 'production' && !err.isOperational) {
    response.error.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

class AppError extends Error {
  constructor(statusCode, code, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = { notFoundHandler, errorHandler, AppError };
