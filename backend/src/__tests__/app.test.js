const request = require('supertest');
const { createApp } = require('../app');

const app = createApp();

describe('GET /health', () => {
  it('responds with 200', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
  });

  it('reports ok status with uptime', async () => {
    const res = await request(app).get('/health');
    expect(res.body.status).toBe('ok');
    expect(typeof res.body.uptimeSeconds).toBe('number');
    expect(new Date(res.body.timestamp).toString()).not.toBe('Invalid Date');
  });
});

describe('GET /metrics', () => {
  it('exposes counters and route stats', async () => {
    const res = await request(app).get('/metrics');
    expect(res.status).toBe(200);
    expect(res.body.counters).toHaveProperty('http_requests_total');
    expect(Array.isArray(Object.keys(res.body.routes))).toBe(true);
  });

  it('increments the request counter after a request', async () => {
    await request(app).get('/health');
    const res = await request(app).get('/metrics');
    expect(res.body.counters.http_requests_total).toBeGreaterThan(0);
  });
});

describe('unknown routes', () => {
  it('returns a JSON 404 for undefined API paths', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body.error).toBe('not_found');
  });
});
