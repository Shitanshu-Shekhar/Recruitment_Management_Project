const { randomUUID } = require('crypto');
const Interview = require('../models/Interview');
const Application = require('../models/Application');

const participants = (user) => ({ $or: [{ applicant: user._id }, { recruiter: user._id }] });

const listInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find(participants(req.user))
      .select('+roomName')
      .populate('job', 'title location')
      .populate('applicant', 'name email')
      .populate('recruiter', 'name email')
      .sort({ scheduledAt: 1 });
    res.json({ success: true, interviews });
  } catch (error) { next(error); }
};

const getInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, ...participants(req.user) })
      .select('+roomName')
      .populate('job', 'title location')
      .populate('applicant', 'name email')
      .populate('recruiter', 'name email');
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, interview });
  } catch (error) { next(error); }
};

const scheduleInterview = async (req, res, next) => {
  try {
    const { applicationId, scheduledAt, durationMinutes, notes } = req.body;
    const application = await Application.findById(applicationId).populate('job', 'title recruiter');
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    if (application.job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can schedule interviews only for your own job postings' });
    }
    if (application.status === 'Rejected') {
      return res.status(400).json({ success: false, message: 'An interview cannot be scheduled for a rejected application' });
    }

    const interview = await Interview.create({
      application: application._id,
      job: application.job._id,
      applicant: application.applicant,
      recruiter: req.user._id,
      scheduledAt,
      durationMinutes: durationMinutes || 30,
      notes: notes || '',
      roomName: `hirewave-${randomUUID()}`
    });
    const populated = await Interview.findById(interview._id)
      .select('+roomName')
      .populate('job', 'title location')
      .populate('applicant', 'name email')
      .populate('recruiter', 'name email');
    res.status(201).json({ success: true, interview: populated });
  } catch (error) { next(error); }
};

const updateInterviewStatus = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, recruiter: req.user._id });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    interview.status = req.body.status;
    await interview.save();
    res.json({ success: true, interview });
  } catch (error) { next(error); }
};

module.exports = { listInterviews, getInterview, scheduleInterview, updateInterviewStatus };
