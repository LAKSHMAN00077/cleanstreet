const { signToken, verifyToken } = require('../tokens');
const { env } = require('../../config/env');

describe('token helpers', () => {
  const user = { _id: 'a'.repeat(24), role: 'admin' };

  it('signs and verifies a token containing the user id and role', () => {
    const token = signToken(user);
    expect(typeof token).toBe('string');

    const payload = verifyToken(token);
    expect(payload.sub).toBe(user._id);
    expect(payload.role).toBe('admin');
    expect(typeof payload.exp).toBe('number');
  });

  it('rejects tampered tokens', () => {
    const token = signToken(user);
    expect(() => verifyToken(`${token}x`)).toThrow();
    expect(env.JWT_SECRET).toBeTruthy();
  });
});
