jest.mock('../../models/User');
jest.mock('../../utils/tokens', () => ({
  signToken: jest.fn(),
  verifyToken: jest.fn(),
}));

const { verifyToken } = require('../../utils/tokens');
const User = require('../../models/User');
const { protect, requireAdmin } = require('../auth');

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

describe('protect', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 401 when no bearer token is present', async () => {
    const res = mockRes();
    const next = jest.fn();
    await protect({ headers: {} }, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when the token is invalid', async () => {
    verifyToken.mockImplementation(() => {
      throw new Error('bad token');
    });
    const res = mockRes();
    const next = jest.fn();
    await protect({ headers: { authorization: 'Bearer nope' } }, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when the user behind the token no longer exists', async () => {
    verifyToken.mockReturnValue({ sub: 'a'.repeat(24) });
    User.findById.mockResolvedValue(null);
    const res = mockRes();
    const next = jest.fn();
    await protect({ headers: { authorization: 'Bearer good' } }, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('attaches the user and calls next for a valid token', async () => {
    verifyToken.mockReturnValue({ sub: 'b'.repeat(24) });
    const user = { _id: 'b'.repeat(24), role: 'user' };
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue(user),
    });
    const res = mockRes();
    const next = jest.fn();
    const req = { headers: { authorization: 'Bearer good' } };

    await protect(req, res, next);

    expect(req.user).toEqual(user);
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });
});

describe('requireAdmin', () => {
  it('returns 403 when the requester is not an admin', () => {
    const res = mockRes();
    const next = jest.fn();
    requireAdmin({ user: { role: 'user' } }, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next for admins', () => {
    const next = jest.fn();
    requireAdmin({ user: { role: 'admin' } }, {}, next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
