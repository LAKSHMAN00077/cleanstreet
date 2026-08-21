const logger = require('../utils/logger');
const metrics = require('../utils/metrics');

function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    metrics.observe(req.baseUrl || req.path, req.method, res.statusCode, durationMs);
    logger.info('http_request', {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Math.round(durationMs),
    });
  });
  next();
}

module.exports = { requestLogger };
