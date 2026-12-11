// Express application setup.
// Middleware, routes, and error handling — does not start the server.

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const config = require('./config');
const { errorHandler, notFoundHandler } = require('./middleware/error-handler');

const app = express();

// ---------------------------------------------------------------------------
// Security & parsing middleware
// ---------------------------------------------------------------------------
app.use(helmet());
app.use(
  cors({
    origin: config.CORS_ORIGIN_LIST,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false, limit: '2mb' }));
app.use(cookieParser());

// ---------------------------------------------------------------------------
// Request logging
// ---------------------------------------------------------------------------
if (!config.IS_PRODUCTION) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ---------------------------------------------------------------------------
// Health check — no auth, no version prefix
// ---------------------------------------------------------------------------
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------------------
// API v1 routes
// ---------------------------------------------------------------------------
const v1Router = express.Router();

const authRoutes = require('./modules/auth/auth.routes');
const propertiesRoutes = require('./modules/properties/properties.routes');
const enquiriesRoutes = require('./modules/enquiries/enquiries.routes');
const visitsRoutes = require('./modules/visits/visits.routes');
const notificationsRoutes = require('./modules/notifications/notifications.routes');
const meRoutes = require('./modules/me/me.routes');
const moderationRoutes = require('./modules/moderation/moderation.routes');

v1Router.get('/health', async (_req, res) => {
  const startTime = Date.now();
  let dbStatus = 'connected';
  let dbLatencyMs = 0;

  try {
    const prisma = require('./db/client');
    await prisma.$queryRaw`SELECT 1`;
    dbLatencyMs = Date.now() - startTime;
  } catch {
    dbStatus = 'disconnected';
  }

  const isHealthy = dbStatus === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    data: {
      status: isHealthy ? 'ok' : 'degraded',
      version: '1.0.0',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database: {
        status: dbStatus,
        latencyMs: dbLatencyMs,
      },
    },
  });
});

v1Router.use('/auth', authRoutes);
v1Router.use('/properties', propertiesRoutes);
v1Router.use('/enquiries', enquiriesRoutes);
v1Router.use('/visits', visitsRoutes);
v1Router.use('/notifications', notificationsRoutes);
v1Router.use('/me', meRoutes);
v1Router.use('/admin', moderationRoutes);

app.use('/api/v1', v1Router);

// ---------------------------------------------------------------------------
// Error handling (must be last)
// ---------------------------------------------------------------------------
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
