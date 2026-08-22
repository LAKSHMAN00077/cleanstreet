const express = require('express');
const cors = require('cors');
const helmet = /** @type {any} */ (require('helmet'));
const routes = require('./routes');
const metrics = require('./utils/metrics');
const { requestLogger } = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { env } = require('./config/env');

function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(/** @type {any} */ (cors({ origin: env.NODE_ENV === 'production' ? undefined : true })));
  app.use(express.json({ limit: '10mb' }));
  app.use(requestLogger);

  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      env: env.NODE_ENV,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/metrics', (req, res) => {
    res.json(metrics.snapshot());
  });

  app.use('/api', routes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
