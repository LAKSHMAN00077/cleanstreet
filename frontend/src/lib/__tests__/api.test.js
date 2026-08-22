import { beforeEach, describe, expect, it, vi } from 'vitest';

const requestInterceptor = { use: vi.fn() };
const responseInterceptor = { use: vi.fn() };

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      interceptors: {
        request: requestInterceptor,
        response: responseInterceptor,
      },
    })),
  },
}));

describe('api client', () => {
  let api;
  let warnSpy;

  beforeEach(async () => {
    vi.resetModules();
    requestInterceptor.use.mockClear();
    responseInterceptor.use.mockClear();
    localStorage.clear();
    ({ api } = await import('../api'));
    warnSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
  });

  function fulfilledHandler(mock) {
    expect(mock.use).toHaveBeenCalledTimes(1);
    return mock.use.mock.calls[0][0];
  }

  function rejectionHandler(mock) {
    expect(mock.use).toHaveBeenCalledTimes(1);
    return mock.use.mock.calls[0][1];
  }

  it('registers request and response interceptors', () => {
    fulfilledHandler(requestInterceptor);
    fulfilledHandler(responseInterceptor);
    expect(requestInterceptor.use).toHaveBeenCalled();
    expect(responseInterceptor.use).toHaveBeenCalled();
  });

  it('attaches the stored bearer token to outgoing requests', () => {
    localStorage.setItem('cleanstreet_token', 'token-abc');
    const attachAuth = fulfilledHandler(requestInterceptor);

    const config = attachAuth({ headers: {} });

    expect(config.headers.Authorization).toBe('Bearer token-abc');
  });

  it('leaves headers untouched when no token is stored', () => {
    const attachAuth = fulfilledHandler(requestInterceptor);

    const config = attachAuth({ headers: {} });

    expect(config.headers.Authorization).toBeUndefined();
  });

  it('redirects to /login on a 401 from a protected endpoint', () => {
    const onError = rejectionHandler(responseInterceptor);
    const assign = vi.fn();
    const original = window.location;
    vi.stubGlobal('window', { ...original, location: { assign } });

    const error = { response: { status: 401 }, config: { url: '/reports/mine' } };

    return Promise.resolve()
      .then(() => expect(onError(error)).rejects.toBeDefined())
      .then(() => {
        expect(assign).toHaveBeenCalledWith('/login');
        expect(localStorage.getItem('cleanstreet_token')).toBeNull();
        vi.unstubAllGlobals();
        warnSpy.mockRestore();
      });
  });

  it('does not redirect for 401s on the auth endpoints themselves', async () => {
    const onError = rejectionHandler(responseInterceptor);
    const assign = vi.fn();
    const original = window.location;
    vi.stubGlobal('window', { ...original, location: { assign } });

    const error = { response: { status: 401 }, config: { url: '/auth/login' } };

    await expect(onError(error)).rejects.toBe(error);
    expect(assign).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
    warnSpy.mockRestore();
  });
});
