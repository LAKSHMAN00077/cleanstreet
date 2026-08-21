const logger = require('../utils/logger');

function notFound(req, res) {
  res.status(404).json({ error: 'not_found', message: `Route ${req.method} ${req.originalUrl} does not exist` });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  const status = err.status || 500;
  logger.error('request_failed', {
    method: req.method,
    path: req.originalUrl,
    status,
    error: err.message,
    stack: status >= 500 ? err.stack : undefined,
  });
  res.status(status).json({
    error: err.code || 'internal_error',
    message: status >= 500 ? 'Internal server error' : err.message,
  });
}

module.exports = { notFound, errorHandler };
