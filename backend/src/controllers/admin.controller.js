const Report = require('../models/Report');
const User = require('../models/User');
const logger = require('../utils/logger');
const { hashPassword } = require('../utils/password');
const {
  reportStatusSchema,
  resetPasswordSchema,
  parse,
  requireObjectId,
  httpError,
} = require('../middleware/validate');

async function handleAdminListReports(req, res, next) {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const reports = await Report.find(filter)
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 });
    return res.json(reports);
  } catch (err) {
    return next(err);
  }
}

async function handleAdminUpdateReportStatus(req, res, next) {
  try {
    const data = parse(reportStatusSchema, req.body);
    requireObjectId(req.params.id, 'report id');
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status: data.status },
      { new: true, runValidators: true }
    );
    if (!report) {
      throw httpError(404, 'not_found', 'Report not found');
    }
    logger.info(
      {
        reportId: report._id.toString(),
        status: report.status,
        actorId: req.user._id.toString(),
      },
      'admin_report_status_updated'
    );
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
      throw httpError(404, 'not_found', 'Report not found');
    }
    await report.deleteOne();
    logger.info({ reportId: req.params.id, actorId: req.user._id.toString() }, 'admin_report_deleted');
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
    const data = parse(resetPasswordSchema, req.body);
    requireObjectId(req.params.id, 'user id');
    const user = await User.findById(req.params.id);
    if (!user) {
      throw httpError(404, 'not_found', 'User not found');
    }
    user.passwordHash = await hashPassword(data.newPassword);
    await user.save();
    logger.info(
      { userId: user._id.toString(), actorId: req.user._id.toString() },
      'admin_password_reset'
    );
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
      throw httpError(404, 'not_found', 'User not found');
    }
    await Report.deleteMany({ reportedBy: user._id });
    logger.info({ userId: req.params.id, actorId: req.user._id.toString() }, 'admin_user_deleted');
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
