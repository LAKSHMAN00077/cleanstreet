jest.mock('../../models/User');
jest.mock('../../utils/logger');
jest.mock('../../utils/password');
jest.mock('../../utils/tokens', () => ({
  signToken: jest.fn().mockReturnValue('signed-token'),
  verifyToken: jest.fn(),
}));

const User = require('../../models/User');
const { signToken } = require('../../utils/tokens');
const { hashPassword, comparePassword } = require('../../utils/password');
const { handleRegister, handleLogin } = require('../auth.controller');

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

const validPayload = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  password: 'longenough1',
};

describe('handleRegister', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates the user and returns a 201 with token and user payload', async () => {
    User.findOne.mockResolvedValue(null);
    hashPassword.mockResolvedValue('hashed-value');
    const created = {
      _id: 'a'.repeat(24),
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      role: 'user',
    };
    User.create = jest.fn().mockResolvedValue(created);
    const res = mockRes();
    const next = jest.fn();

    await handleRegister({ body: validPayload }, res, next);

    expect(User.create).toHaveBeenCalledWith({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      passwordHash: 'hashed-value',
    });
    expect(signToken).toHaveBeenCalledWith(created);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ token: 'signed-token', user: expect.objectContaining({ id: created._id }) })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('passes a 409 conflict to next when the email is taken', async () => {
    User.findOne.mockResolvedValue({ _id: 'b'.repeat(24) });
    const res = mockRes();
    const next = jest.fn();

    await handleRegister({ body: validPayload }, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].status).toBe(409);
    expect(res.json).not.toHaveBeenCalled();
  });

  it('passes a 400 validation error to next for an invalid payload', async () => {
    const res = mockRes();
    const next = jest.fn();

    await handleRegister({ body: { ...validPayload, password: 'short' } }, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].status).toBe(400);
    expect(User.findOne).not.toHaveBeenCalled();
  });
});

describe('handleLogin', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns a token and user payload for valid credentials', async () => {
    const user = {
      _id: 'c'.repeat(24),
      name: 'Ada',
      email: 'ada@example.com',
      role: 'user',
      passwordHash: 'stored-hash',
    };
    User.findOne.mockResolvedValue(user);
    comparePassword.mockResolvedValue(true);
    const res = mockRes();
    const next = jest.fn();

    await handleLogin(
      { body: { email: 'ada@example.com', password: 'longenough1' } },
      res,
      next
    );

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ token: 'signed-token', user: expect.objectContaining({ name: 'Ada' }) })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('passes a 401 unauthorized error to next for wrong credentials', async () => {
    const user = { passwordHash: 'stored-hash' };
    User.findOne.mockResolvedValue(user);
    comparePassword.mockResolvedValue(false);
    const res = mockRes();
    const next = jest.fn();

    await handleLogin(
      { body: { email: 'ada@example.com', password: 'wrongpassword' } },
      res,
      next
    );

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].status).toBe(401);
  });

  it('passes a 401 when the user does not exist', async () => {
    User.findOne.mockResolvedValue(null);
    const res = mockRes();
    const next = jest.fn();

    await handleLogin(
      { body: { email: 'ghost@example.com', password: 'longenough1' } },
      res,
      next
    );

    expect(next.mock.calls[0][0].status).toBe(401);
  });
});
