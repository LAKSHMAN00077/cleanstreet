const isDev = import.meta.env.DEV;

function emit(level, message, meta = {}) {
  if (!isDev && level === 'debug') return;
  const payload = { level, time: new Date().toISOString(), message, ...meta };
  const line = JSON.stringify(payload);
  if (level === 'error') {
    console.error(line);
  } else {
    console.info(line);
  }
}

export const logger = {
  debug: (message, meta) => emit('debug', message, meta),
  info: (message, meta) => emit('info', message, meta),
  warn: (message, meta) => emit('warn', message, meta),
  error: (message, meta) => emit('error', message, meta),
};
