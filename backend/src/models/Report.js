const mongoose = require('mongoose');

const REPORT_STATUSES = ['pending', 'in_progress', 'resolved', 'rejected'];

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 4, maxlength: 120 },
    description: { type: String, required: true, trim: true, minlength: 20, maxlength: 2000 },
    location: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true },
    status: { type: String, enum: REPORT_STATUSES, default: 'pending' },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
module.exports.REPORT_STATUSES = REPORT_STATUSES;
