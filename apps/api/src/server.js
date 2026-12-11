// Server entry point — starts the Express app.

const app = require('./app');
const config = require('./config');

const PORT = config.PORT;

app.listen(PORT, () => {
  console.log(`[API] Server listening on http://localhost:${PORT}`);
  console.log(`[API] Health: http://localhost:${PORT}/api/v1/health`);
  console.log(`[API] Environment: ${config.NODE_ENV}`);
});
