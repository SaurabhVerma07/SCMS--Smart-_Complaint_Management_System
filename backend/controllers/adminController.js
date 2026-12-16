const Complaint = require('../models/Complaint');
const User = require('../models/User');
const Department = require('../models/Department');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorMiddleware');
const { isValidStatusTransition } = require('../utils/statusTransitions');
const escapeRegex = require('../utils/escapeRegex');

/**
 * @desc    List all complaints with filters & pagination (Admin)
 * @route   GET /api/admin/complaints
 * @access  Admin
 */
const getAllComplaints = asyncHandler(async (req, res) => {
  const {
    status,
    department,
    category,
    priority,
    startDate,
    endDate,
    search,
    page = 1,
    limit = 10,
  } = req.query;

  const filter = {};

  if (status) filter.status = status;
  if (department) filter.department = department;
  if (category) filter.category = category;
  if (priority) filter.priority = priority;

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { complaintId: regex },
      { title: regex },
      { description: regex },
      { location: regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate('category', 'name')
      .populate('department', 'name')
      .populate('citizen', 'name email phone')
      .populate('assignedTo', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Complaint.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    complaints,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

/**
 * @desc    Assign a complaint to an active officer in the same department
 * @route   PUT /api/admin/complaints/:id/assign
 * @access  Admin
 */
const assignComplaint = asyncHandler(async (req, res) => {
  const { officerId, remark } = req.body;

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404);
  }

  if (['Resolved', 'Rejected', 'Closed'].includes(complaint.status)) {
    throw new AppError(
      `Cannot assign a complaint that is already ${complaint.status}.`,
      400
    );
  }

  // Validate transition when moving from Pending -> Assigned, or allow re-assigning while Assigned
  if (complaint.status !== 'Assigned' && !isValidStatusTransition(complaint.status, 'Assigned')) {
    throw new AppError(
      `Cannot transition complaint from ${complaint.status} to Assigned.`,
      400
    );
  }

  const officer = await User.findById(officerId).populate('department', 'name');
  if (!officer || officer.role !== 'officer') {
    throw new AppError('Selected user is not a valid officer.', 404);
  }

  if (!officer.isActive) {
    throw new AppError('Cannot assign complaint to a deactivated officer.', 400);
  }

  if (
    !officer.department ||
    officer.department._id.toString() !== complaint.department.toString()
  ) {
    throw new AppError(
      'Officer must belong to the same department as the complaint.',
      400
    );
  }

  complaint.assignedTo = officer._id;
  complaint.status = 'Assigned';
  complaint.timeline.push({
    status: 'Assigned',
    remark: remark?.trim() || `Assigned to officer ${officer.name}`,
    updatedBy: req.user._id,
    timestamp: new Date(),
  });

  await complaint.save();

  const updated = await Complaint.findById(complaint._id)
    .populate('category', 'name')
    .populate('department', 'name')
    .populate('citizen', 'name email phone')
    .populate('assignedTo', 'name email phone department')
    .populate('timeline.updatedBy', 'name email role');

  res.status(200).json({
    success: true,
    message: `Complaint assigned to ${officer.name}.`,
    complaint: updated,
  });
});

/**
 * @desc    List officers (optionally filtered by department and active status)
 * @route   GET /api/admin/officers
 * @access  Admin
 */
const getOfficers = asyncHandler(async (req, res) => {
  const filter = { role: 'officer' };
  if (req.query.department) {
    filter.department = req.query.department;
  }
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true';
  }

  const officers = await User.find(filter)
    .populate('department', 'name')
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: officers.length,
    officers,
  });
});

/**
 * @desc    List all users (filterable by role, search, active status)
 * @route   GET /api/admin/users
 * @access  Admin
 */
const getUsers = asyncHandler(async (req, res) => {
  const { role, search, isActive } = req.query;
  const filter = {};

  if (role) filter.role = role;
  if (isActive !== undefined && isActive !== '') {
    filter.isActive = isActive === 'true';
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const users = await User.find(filter)
    .populate('department', 'name')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: users.length,
    users,
  });
});

/**
 * @desc    Create an officer or admin account (Admin only)
 * @route   POST /api/admin/users
 * @access  Admin
 */
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone = '', department } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  let departmentId = null;
  if (role === 'officer') {
    if (!department) {
      throw new AppError('Department is required for officer accounts.', 400);
    }
    const deptExists = await Department.findById(department);
    if (!deptExists) {
      throw new AppError('Selected department does not exist.', 400);
    }
    departmentId = deptExists._id;
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    phone,
    department: departmentId,
  });

  const populatedUser = await User.findById(user._id).populate('department', 'name description');

  res.status(201).json({
    success: true,
    message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully.`,
    user: populatedUser,
  });
});

/**
 * @desc    Activate or deactivate a user account
 * @route   PATCH /api/admin/users/:id  &  PATCH /api/admin/users/:id/status
 * @access  Admin
 */
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate('department', 'name');
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (user._id.toString() === req.user._id.toString()) {
    throw new AppError('You cannot deactivate your own admin account.', 400);
  }

  const nextState =
    typeof req.body.isActive === 'boolean' ? req.body.isActive : !user.isActive;
  user.isActive = nextState;
  await user.save();

  res.status(200).json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
    user,
  });
});

module.exports = {
  getAllComplaints,
  assignComplaint,
  getOfficers,
  getUsers,
  createUser,
  toggleUserStatus,
};
