const Report = require('../models/Report');
const User = require('../models/User');
const logger = require('../utils/logger');
const { requireObjectId, requireFields } = require('../middleware/validate');

async function handleAdminListReports(req, res, next) {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const reports = await Report.find(filter).populate('reportedBy', 'name email').sort({ createdAt: -1 });
    return res.json(reports);
  } catch (err) {
    return next(err);
  }
}

async function handleAdminUpdateReportStatus(req, res, next) {
  try {
    requireFields(req.body, ['status']);
    requireObjectId(req.params.id, 'report id');
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!report) {
      const error = new Error('Report not found');
      error.status = 404;
      error.code = 'not_found';
      throw error;
    }
    logger.info('admin_report_status_updated', {
      reportId: report._id.toString(),
      status: report.status,
      actorId: req.user._id.toString(),
    });
    return res.json(report);
  } catch (err) {
    return next(err);
  }
}

async function handleAdminDeleteReport(req, res, next) {
  try {
    requireObjectId(req.params.id, 'report id');
    const report = await Report.findById(req.params.id);
    if (!report) {
      const error = new Error('Report not found');
      error.status = 404;
      error.code = 'not_found';
      throw error;
    }
    await report.deleteOne();
    logger.info('admin_report_deleted', {
      reportId: req.params.id,
      actorId: req.user._id.toString(),
    });
    return res.json({ message: 'Report deleted' });
  } catch (err) {
    return next(err);
  }
}

async function handleAdminListUsers(req, res, next) {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    return res.json(users);
  } catch (err) {
    return next(err);
  }
}

async function handleAdminResetPassword(req, res, next) {
  try {
    requireObjectId(req.params.id, 'user id');
    if (typeof req.body.newPassword !== 'string' || req.body.newPassword.length < 8) {
      const error = new Error('newPassword must be a string of at least 8 characters');
      error.status = 400;
      error.code = 'validation_error';
      throw error;
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      const error = new Error('User not found');
      error.status = 404;
      error.code = 'not_found';
      throw error;
    }
    user.passwordHash = await User.hashPassword(req.body.newPassword);
    await user.save();
    logger.info('admin_password_reset', {
      userId: user._id.toString(),
      actorId: req.user._id.toString(),
    });
    return res.json({ message: 'Password updated' });
  } catch (err) {
    return next(err);
  }
}

async function handleAdminDeleteUser(req, res, next) {
  try {
    requireObjectId(req.params.id, 'user id');
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      const error = new Error('User not found');
      error.status = 404;
      error.code = 'not_found';
      throw error;
    }
    await Report.deleteMany({ reportedBy: user._id });
    logger.info('admin_user_deleted', { userId: req.params.id, actorId: req.user._id.toString() });
    return res.json({ message: 'User and their reports deleted' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  handleAdminListReports,
  handleAdminUpdateReportStatus,
  handleAdminDeleteReport,
  handleAdminListUsers,
  handleAdminResetPassword,
  handleAdminDeleteUser,
};
