const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };

const configuredLevel =
  LEVELS[process.env.LOG_LEVEL] ||
  (process.env.NODE_ENV === 'production' ? LEVELS.info : LEVELS.debug);

function write(level, message, meta = {}) {
  if (LEVELS[level] < configuredLevel) return;
  const entry = JSON.stringify({
    level,
    time: new Date().toISOString(),
    message,
    ...meta,
  });
  if (level === 'error') {
    process.stderr.write(`${entry}\n`);
  } else {
    process.stdout.write(`${entry}\n`);
  }
}

const logger = {
  debug: (message, meta) => write('debug', message, meta),
  info: (message, meta) => write('info', message, meta),
  warn: (message, meta) => write('warn', message, meta),
  error: (message, meta) => write('error', message, meta),
};

module.exports = logger;
