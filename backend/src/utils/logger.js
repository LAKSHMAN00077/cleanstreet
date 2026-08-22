const pino = require('pino');

const level =
  process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug');

const pinoLogger = pino({
  level,
  base: undefined,
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level(label) {
      return { level: label };
    },
  },
});

function wrap(fn) {
  return (message, meta) => (meta ? fn(meta, message) : fn(message));
}

const logger = {
  debug: wrap(pinoLogger.debug.bind(pinoLogger)),
  info: wrap(pinoLogger.info.bind(pinoLogger)),
  warn: wrap(pinoLogger.warn.bind(pinoLogger)),
  error: wrap(pinoLogger.error.bind(pinoLogger)),
};

module.exports = logger;
