const Report = require('../models/Report');
const logger = require('../utils/logger');
const { requireFields } = require('../middleware/validate');

async function handleCreateReport(req, res, next) {
  try {
    requireFields(req.body, ['title', 'description', 'location', 'imageUrl']);
    const report = await Report.create({
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      location: req.body.location.trim(),
      imageUrl: req.body.imageUrl,
      reportedBy: req.user._id,
    });
    logger.info('report_created', { reportId: report._id.toString(), userId: req.user._id.toString() });
    return res.status(201).json(report);
  } catch (err) {
    return next(err);
  }
}

async function handleListMyReports(req, res, next) {
  try {
    const reports = await Report.find({ reportedBy: req.user._id }).sort({ createdAt: -1 });
    return res.json(reports);
  } catch (err) {
    return next(err);
  }
}

async function handleDeleteReport(req, res, next) {
  try {
    const report = await Report.findOne({ _id: req.params.id, reportedBy: req.user._id });
    if (!report) {
      const error = new Error('Report not found');
      error.status = 404;
      error.code = 'not_found';
      throw error;
    }
    await report.deleteOne();
    logger.info('report_deleted', { reportId: req.params.id, userId: req.user._id.toString() });
    return res.json({ message: 'Report deleted' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { handleCreateReport, handleListMyReports, handleDeleteReport };
