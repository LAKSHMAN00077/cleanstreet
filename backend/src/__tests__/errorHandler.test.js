jest.mock('../utils/logger');

const logger = require('../utils/logger');
const metrics = require('../utils/metrics');
const { notFound, errorHandler } = require('../middleware/errorHandler');

function mockRes(headersSent = false) {
  return {
    headersSent,
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

describe('notFound', () => {
  it('responds with a JSON 404 describing the missing route', () => {
    const res = mockRes();
    notFound({ method: 'GET', originalUrl: '/api/nope' }, res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'not_found' })
    );
  });
});

describe('errorHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns the error message and status for client errors', () => {
    const res = mockRes();
    const err = Object.assign(new Error('Bad input'), { status: 400, code: 'validation_error' });

    errorHandler(err, { method: 'POST', originalUrl: '/api/reports' }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'validation_error', message: 'Bad input' });
    expect(logger.error).toHaveBeenCalled();
  });

  it('hides internals and reports internal_error for unexpected errors', () => {
    const res = mockRes();
    errorHandler(new Error('database exploded'), {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'internal_error',
      message: 'Internal server error',
    });
  });

  it('delegates to next when headers were already sent', () => {
    const res = mockRes(true);
    const next = jest.fn();
    const err = new Error('late failure');

    errorHandler(err, {}, res, next);

    expect(next).toHaveBeenCalledWith(err);
    expect(res.status).not.toHaveBeenCalled();
  });
});

describe('metrics.reset', () => {
  it('clears counters and route stats', () => {
    metrics.observe('/health', 'GET', 200, 5);
    metrics.snapshot();
    expect(metrics.snapshot().counters.http_requests_total).toBeGreaterThan(0);

    metrics.reset();

    const snap = metrics.snapshot();
    expect(snap.counters.http_requests_total).toBe(0);
    expect(snap.counters.http_errors_total).toBe(0);
    expect(snap.routes).toEqual({});
  });
});
