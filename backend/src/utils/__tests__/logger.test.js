const mockPino = {
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

jest.mock('pino', () => {
  const factory = jest.fn(() =>
    Object.assign(mockPino, {
      stdTimeFunctions: { isoTime: () => ',"time":"2026-01-01T00:00:00Z"' },
    })
  );
  factory.stdTimeFunctions = { isoTime: () => ',"time":"2026-01-01T00:00:00Z"' };
  return factory;
});

describe('logger', () => {
  let logger;

  beforeAll(() => {
    logger = require('../logger');
  });

  beforeEach(() => {
    for (const level of ['debug', 'info', 'warn', 'error']) {
      mockPino[level].mockClear();
    }
  });

  it('forwards message-only calls without a merging object', () => {
    logger.info('server_started');
    expect(mockPino.info).toHaveBeenCalledTimes(1);
    expect(mockPino.info).toHaveBeenCalledWith('server_started');
  });

  it('passes metadata as the merging object', () => {
    logger.warn('request_slow', { durationMs: 900 });
    expect(mockPino.warn).toHaveBeenCalledWith({ durationMs: 900 }, 'request_slow');
  });

  it('supports all four levels', () => {
    logger.debug('d');
    logger.error('e');
    expect(mockPino.debug).toHaveBeenCalledWith('d');
    expect(mockPino.error).toHaveBeenCalledWith('e');
  });
});
