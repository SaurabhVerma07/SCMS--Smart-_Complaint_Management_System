const express = require('express');
const { body, param } = require('express-validator');
const {
  getAllComplaints,
  assignComplaint,
  getOfficers,
  getUsers,
  createUser,
  toggleUserStatus,
} = require('../controllers/adminController');
const { getAdminStats } = require('../controllers/statsController');
const {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require('../controllers/departmentController');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

// Stats & analytics
router.get('/stats', getAdminStats);

// Complaints management
router.get('/complaints', getAllComplaints);
router.put(
  '/complaints/:id/assign',
  [
    param('id').isMongoId().withMessage('Invalid complaint ID'),
    body('officerId').isMongoId().withMessage('Valid officer ID is required'),
    body('remark').optional().trim().isLength({ max: 500 }).withMessage('Remark too long'),
  ],
  validateRequest,
  assignComplaint
);

// Departments CRUD
router.get('/departments', getDepartments);
router.post(
  '/departments',
  [body('name').trim().notEmpty().withMessage('Department name is required')],
  validateRequest,
  createDepartment
);
router.put(
  '/departments/:id',
  [
    param('id').isMongoId().withMessage('Invalid department ID'),
    body('name').optional().trim().notEmpty().withMessage('Department name cannot be empty'),
  ],
  validateRequest,
  updateDepartment
);
router.delete(
  '/departments/:id',
  [param('id').isMongoId().withMessage('Invalid department ID')],
  validateRequest,
  deleteDepartment
);

// Categories CRUD
router.get('/categories', getCategories);
router.post(
  '/categories',
  [
    body('name').trim().notEmpty().withMessage('Category name is required'),
    body('department').isMongoId().withMessage('Valid department is required'),
  ],
  validateRequest,
  createCategory
);
router.put(
  '/categories/:id',
  [
    param('id').isMongoId().withMessage('Invalid category ID'),
    body('name').optional().trim().notEmpty().withMessage('Category name cannot be empty'),
    body('department').optional().isMongoId().withMessage('Invalid department ID'),
  ],
  validateRequest,
  updateCategory
);
router.delete(
  '/categories/:id',
  [param('id').isMongoId().withMessage('Invalid category ID')],
  validateRequest,
  deleteCategory
);

// Officers & Users management
router.get('/officers', getOfficers);
router.get('/users', getUsers);
router.post(
  '/users',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long'),
    body('role')
      .isIn(['officer', 'admin'])
      .withMessage('Role must be officer or admin'),
    body('department')
      .if(body('role').equals('officer'))
      .notEmpty()
      .withMessage('Department is required for officer accounts')
      .isMongoId()
      .withMessage('Invalid department ID'),
  ],
  validateRequest,
  createUser
);
router.patch(
  '/users/:id',
  [param('id').isMongoId().withMessage('Invalid user ID')],
  validateRequest,
  toggleUserStatus
);
router.patch(
  '/users/:id/status',
  [param('id').isMongoId().withMessage('Invalid user ID')],
  validateRequest,
  toggleUserStatus
);

module.exports = router;
