const express = require('express');
const { body, param } = require('express-validator');
const {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  getComplaintAttachment,
} = require('../controllers/complaintController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  authorizeRoles('citizen'),
  upload.array('attachments', 3),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('department').isMongoId().withMessage('Valid department is required'),
    body('category').isMongoId().withMessage('Valid category is required'),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high'])
      .withMessage('Priority must be low, medium, or high'),
    body('location').trim().notEmpty().withMessage('Location is required'),
  ],
  validateRequest,
  createComplaint
);

router.get('/my', authorizeRoles('citizen'), getMyComplaints);

router.get(
  '/:id/attachments/:filename',
  [param('id').isMongoId().withMessage('Invalid complaint ID')],
  validateRequest,
  getComplaintAttachment
);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid complaint ID')],
  validateRequest,
  getComplaintById
);

module.exports = router;
