const express = require('express');
const { body, param } = require('express-validator');
const {
  getAssignedComplaints,
  getOfficerComplaintById,
  updateComplaintStatus,
} = require('../controllers/officerController');
const { getOfficerStats } = require('../controllers/statsController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { COMPLAINT_STATUSES } = require('../models/Complaint');

const router = express.Router();

router.use(protect, authorizeRoles('officer'));

router.get('/stats', getOfficerStats);
router.get('/complaints', getAssignedComplaints);

router.get(
  '/complaints/:id',
  [param('id').isMongoId().withMessage('Invalid complaint ID')],
  validateRequest,
  getOfficerComplaintById
);

router.put(
  '/complaints/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid complaint ID'),
    body('status')
      .isIn(COMPLAINT_STATUSES)
      .withMessage(`Status must be one of: ${COMPLAINT_STATUSES.join(', ')}`),
    body('remark').trim().notEmpty().withMessage('A remark is required when updating status'),
  ],
  validateRequest,
  updateComplaintStatus
);

module.exports = router;
