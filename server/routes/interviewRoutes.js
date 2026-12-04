const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/role');
const { validate } = require('../middleware/validate');
const { listInterviews, getInterview, scheduleInterview, updateInterviewStatus } = require('../controllers/interviewController');

const router = express.Router();
const scheduleValidation = [
  body('applicationId').isMongoId().withMessage('A valid application is required'),
  body('scheduledAt').isISO8601().withMessage('Choose a valid interview date and time').toDate()
    .custom((value) => value > new Date()).withMessage('Interview time must be in the future'),
  body('durationMinutes').optional().isInt({ min: 15, max: 180 }).withMessage('Duration must be between 15 and 180 minutes'),
  body('notes').optional().isString().trim().isLength({ max: 1000 }).withMessage('Notes cannot exceed 1000 characters')
];
const statusValidation = [body('status').isIn(['Cancelled', 'Completed']).withMessage('Status must be Cancelled or Completed')];

router.use(protect);
router.get('/mine', authorizeRoles('applicant', 'recruiter'), listInterviews);
router.get('/:id', authorizeRoles('applicant', 'recruiter'), getInterview);
router.post('/', authorizeRoles('recruiter'), validate(scheduleValidation), scheduleInterview);
router.patch('/:id/status', authorizeRoles('recruiter'), validate(statusValidation), updateInterviewStatus);

module.exports = router;
