const Report = require('../models/Report');
const logger = require('../utils/logger');
const { reportSchema, parse, httpError } = require('../middleware/validate');

async function handleCreateReport(req, res, next) {
  try {
    const data = parse(reportSchema, req.body);
    const report = await Report.create({
      ...data,
      reportedBy: req.user._id,
    });
    logger.info(
      { reportId: report._id.toString(), userId: req.user._id.toString() },
      'report_created'
    );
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
      throw httpError(404, 'not_found', 'Report not found');
    }
    await report.deleteOne();
    logger.info({ reportId: req.params.id, userId: req.user._id.toString() }, 'report_deleted');
    return res.json({ message: 'Report deleted' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { handleCreateReport, handleListMyReports, handleDeleteReport };
