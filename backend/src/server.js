require('dotenv').config();
const logger = require('./utils/logger');
const { connectDatabase, disconnectDatabase } = require('./config/db');
const { createApp } = require('./app');
const { env } = require('./config/env');

async function main() {
  await connectDatabase();
  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info('server_started', { port: env.PORT, env: env.NODE_ENV });
  });

  const shutdown = async (signal) => {
    logger.info('server_shutting_down', { signal });
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err) => {
  logger.error('server_start_failed', { error: err.message });
  process.exit(1);
});
