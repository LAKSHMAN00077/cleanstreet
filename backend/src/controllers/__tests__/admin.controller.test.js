jest.mock('../../models/Report');
jest.mock('../../models/User');
jest.mock('../../utils/logger');
jest.mock('../../utils/password');

const Report = require('../../models/Report');
const User = require('../../models/User');
const {
  handleAdminDeleteReport,
  handleAdminResetPassword,
  handleAdminUpdateReportStatus,
} = require('../admin.controller');

const ADMIN_ID = '507f1f77bcf86cd799439011';

beforeEach(() => {
  jest.clearAllMocks();
});

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

function expectNextError(next, status, code) {
  expect(next).toHaveBeenCalledTimes(1);
  const err = next.mock.calls[0][0];
  expect(err.status).toBe(status);
  if (code) {
    expect(err.code).toBe(code);
  }
}

describe('handleAdminDeleteReport', () => {
  it('passes a 404 error to next when the report does not exist', async () => {
    Report.findById.mockResolvedValue(null);
    const next = jest.fn();
    await handleAdminDeleteReport(
      { params: { id: 'a'.repeat(24) }, user: { _id: ADMIN_ID } },
      mockRes(),
      next
    );
    expectNextError(next, 404, 'not_found');
  });

  it('returns 200 and deletes the report when it exists', async () => {
    const deleteOne = jest.fn().mockResolvedValue();
    Report.findById.mockResolvedValue({ _id: 'b'.repeat(24), deleteOne });
    const res = mockRes();
    const next = jest.fn();
    await handleAdminDeleteReport(
      { params: { id: 'b'.repeat(24) }, user: { _id: ADMIN_ID } },
      res,
      next
    );
    expect(deleteOne).toHaveBeenCalledTimes(1);
    expect(res.json).toHaveBeenCalledWith({ message: 'Report deleted' });
    expect(next).not.toHaveBeenCalled();
  });

  it('passes a 400 error to next for a malformed report id', async () => {
    const next = jest.fn();
    await handleAdminDeleteReport(
      { params: { id: 'not-an-id' }, user: { _id: ADMIN_ID } },
      mockRes(),
      next
    );
    expectNextError(next, 400, 'validation_error');
    expect(Report.findById).not.toHaveBeenCalled();
  });
});

describe('handleAdminUpdateReportStatus', () => {
  it('passes a 400 error to next when status is missing', async () => {
    const next = jest.fn();
    await handleAdminUpdateReportStatus(
      { params: { id: 'c'.repeat(24) }, body: {}, user: { _id: ADMIN_ID } },
      mockRes(),
      next
    );
    expectNextError(next, 400, 'validation_error');
    expect(Report.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('returns 200 with the updated report', async () => {
    Report.findByIdAndUpdate.mockResolvedValue({ _id: 'c'.repeat(24), status: 'resolved' });
    const res = mockRes();
    const next = jest.fn();
    await handleAdminUpdateReportStatus(
      { params: { id: 'c'.repeat(24) }, body: { status: 'resolved' }, user: { _id: ADMIN_ID } },
      res,
      next
    );
    expect(Report.findByIdAndUpdate).toHaveBeenCalledWith(
      'c'.repeat(24),
      { status: 'resolved' },
      { new: true, runValidators: true }
    );
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ status: 'resolved' }));
    expect(next).not.toHaveBeenCalled();
  });
});

describe('handleAdminResetPassword', () => {
  it('passes a 400 error to next when the new password is shorter than 8 characters', async () => {
    const next = jest.fn();
    await handleAdminResetPassword(
      { params: { id: 'd'.repeat(24) }, body: { newPassword: 'short' }, user: { _id: ADMIN_ID } },
      mockRes(),
      next
    );
    expectNextError(next, 400, 'validation_error');
    expect(User.findById).not.toHaveBeenCalled();
  });

  it('passes a 404 error to next when the user does not exist', async () => {
    User.findById.mockResolvedValue(null);
    const next = jest.fn();
    await handleAdminResetPassword(
      {
        params: { id: 'e'.repeat(24) },
        body: { newPassword: 'longenough1' },
        user: { _id: ADMIN_ID },
      },
      mockRes(),
      next
    );
    expectNextError(next, 404, 'not_found');
  });

  it('returns 200 and saves the new password hash for a valid request', async () => {
    const save = jest.fn().mockResolvedValue();
    User.findById.mockResolvedValue({ _id: 'f'.repeat(24), save, passwordHash: '' });
    const { hashPassword } = require('../../utils/password');
    hashPassword.mockResolvedValue('hashed-value');
    const res = mockRes();
    const next = jest.fn();
    await handleAdminResetPassword(
      {
        params: { id: 'f'.repeat(24) },
        body: { newPassword: 'longenough1' },
        user: { _id: ADMIN_ID },
      },
      res,
      next
    );
    expect(save).toHaveBeenCalledTimes(1);
    expect(res.json).toHaveBeenCalledWith({ message: 'Password updated' });
    expect(next).not.toHaveBeenCalled();
  });
});
