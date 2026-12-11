// Environment configuration with validation.
// Reads from .env in development; in production, env vars are set externally.

const path = require('node:path');

if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config({ path: path.resolve(__dirname, '../../../../.env') });
  require('dotenv').config({ path: path.resolve(process.cwd(), '.env') });
  require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });
  require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
}

/** Required environment variables and their descriptions. */
const REQUIRED = {
  DATABASE_URL: 'Database connection string (e.g. file:./dev.db or postgresql://...)',
  SESSION_SECRET: 'Secret for signing session cookies (min 32 chars)',
};

/** Optional variables with defaults. */
const DEFAULTS = {
  NODE_ENV: 'development',
  API_PORT: '4000',
  CORS_ORIGINS: 'http://localhost:3000',
};

function loadConfig() {
  const missing = [];
  const config = {};

  // Load required vars
  for (const [key, desc] of Object.entries(REQUIRED)) {
    const val = process.env[key];
    if (!val || !val.trim()) {
      missing.push(`  ${key} — ${desc}`);
    } else {
      config[key] = val.trim();
    }
  }

  // Load optional vars with defaults
  for (const [key, defaultVal] of Object.entries(DEFAULTS)) {
    config[key] = (process.env[key] || defaultVal).trim();
  }

  // Derived values
  config.PORT = parseInt(config.API_PORT, 10) || 4000;
  config.IS_PRODUCTION = config.NODE_ENV === 'production';
  config.CORS_ORIGIN_LIST = config.CORS_ORIGINS
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (missing.length && config.NODE_ENV === 'production') {
    console.error('Missing required environment variables:\n' + missing.join('\n'));
    process.exit(1);
  }

  if (missing.length) {
    console.warn(
      'Warning: missing environment variables (non-production, continuing):\n' +
        missing.join('\n')
    );
  }

  return config;
}

const config = loadConfig();

module.exports = config;
