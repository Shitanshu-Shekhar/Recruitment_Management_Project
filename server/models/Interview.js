const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true
    },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, min: 15, max: 180, default: 30 },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    roomName: { type: String, required: true, unique: true, select: false },
    status: { type: String, enum: ['Scheduled', 'Cancelled', 'Completed'], default: 'Scheduled' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Interview', interviewSchema);
