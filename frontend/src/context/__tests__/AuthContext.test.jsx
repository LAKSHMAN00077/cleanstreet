import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../AuthContext';

const apiMock = vi.fn();

vi.mock('../../lib/api', () => ({
  api: {
    post: (...args) => apiMock(...args),
    get: vi.fn().mockResolvedValue({ data: [] }),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

function Harness({ capture }) {
  const auth = useAuth();
  capture(auth);
  return (
    <div>
      <span data-testid="user">{auth.user ? auth.user.email : 'anonymous'}</span>
    </div>
  );
}

function renderHarness() {
  const capture = vi.fn();
  render(
    <AuthProvider>
      <Harness capture={capture} />
    </AuthProvider>
  );
  return capture;
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    apiMock.mockReset();
  });

  it('login stores the token and sets the user on success', async () => {
    const capture = renderHarness();
    const { login } = capture.mock.calls.at(-1)[0];

    apiMock.mockResolvedValue({
      data: { token: 'token-123', user: { id: 'u1', email: 'ada@example.com', role: 'user' } },
    });

    await act(async () => {
      await login('ada@example.com', 'longenough1');
    });

    expect(localStorage.getItem('cleanstreet_token')).toBe('token-123');
    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('ada@example.com');
    });
  });

  it('login surfaces the API error message on failure and keeps the user signed out', async () => {
    const capture = renderHarness();
    const { login } = capture.mock.calls.at(-1)[0];

    apiMock.mockRejectedValue({
      response: { status: 401, data: { message: 'Invalid email or password' } },
    });

    await act(async () => {
      await expect(login('ada@example.com', 'wrongpassword')).rejects.toThrow();
    });

    expect(localStorage.getItem('cleanstreet_token')).toBeNull();
    const latest = capture.mock.calls.at(-1)[0];
    expect(latest.error).toBe('Invalid email or password');
    expect(latest.user).toBeNull();
  });

  it('register persists a new session', async () => {
    const capture = renderHarness();
    const { register } = capture.mock.calls.at(-1)[0];

    apiMock.mockResolvedValue({
      data: { token: 'token-new', user: { id: 'u2', email: 'new@example.com', role: 'user' } },
    });

    await act(async () => {
      await register({ name: 'Ada', email: 'new@example.com', password: 'longenough1' });
    });

    expect(apiMock).toHaveBeenCalledWith('/auth/register', {
      name: 'Ada',
      email: 'new@example.com',
      password: 'longenough1',
    });
    expect(localStorage.getItem('cleanstreet_token')).toBe('token-new');
  });

  it('logout clears the stored session', async () => {
    localStorage.setItem('cleanstreet_token', 'stale-token');
    localStorage.setItem('cleanstreet_user', JSON.stringify({ id: 'u1' }));

    const capture = renderHarness();

    await act(async () => {
      capture.mock.calls.at(-1)[0].logout();
    });

    expect(localStorage.getItem('cleanstreet_token')).toBeNull();
    expect(localStorage.getItem('cleanstreet_user')).toBeNull();
  });
});
