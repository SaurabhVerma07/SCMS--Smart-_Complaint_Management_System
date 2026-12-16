const Department = require('../models/Department');
const Category = require('../models/Category');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorMiddleware');
const escapeRegex = require('../utils/escapeRegex');

/**
 * @desc    List all departments
 * @route   GET /api/departments  &  GET /api/admin/departments
 * @access  Public (read) / Admin
 */
const getDepartments = asyncHandler(async (_req, res) => {
  const departments = await Department.find().sort({ name: 1 });
  res.status(200).json({
    success: true,
    count: departments.length,
    departments,
  });
});

/**
 * @desc    Create a new department
 * @route   POST /api/admin/departments
 * @access  Admin
 */
const createDepartment = asyncHandler(async (req, res) => {
  const { name, description = '' } = req.body;

  const existing = await Department.findOne({
    name: { $regex: new RegExp(`^${escapeRegex(name.trim())}$`, 'i') },
  });
  if (existing) {
    throw new AppError('A department with this name already exists.', 409);
  }

  const department = await Department.create({
    name: name.trim(),
    description: description.trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Department created successfully.',
    department,
  });
});

/**
 * @desc    Update a department
 * @route   PUT /api/admin/departments/:id
 * @access  Admin
 */
const updateDepartment = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const department = await Department.findById(req.params.id);

  if (!department) {
    throw new AppError('Department not found.', 404);
  }

  if (name && name.trim().toLowerCase() !== department.name.toLowerCase()) {
    const duplicate = await Department.findOne({
      _id: { $ne: department._id },
      name: { $regex: new RegExp(`^${escapeRegex(name.trim())}$`, 'i') },
    });
    if (duplicate) {
      throw new AppError('Another department with this name already exists.', 409);
    }
    department.name = name.trim();
  }

  if (description !== undefined) {
    department.description = description.trim();
  }

  await department.save();

  res.status(200).json({
    success: true,
    message: 'Department updated successfully.',
    department,
  });
});

/**
 * @desc    Delete a department (blocked if linked to categories, officers, or complaints)
 * @route   DELETE /api/admin/departments/:id
 * @access  Admin
 */
const deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) {
    throw new AppError('Department not found.', 404);
  }

  const [categoryCount, officerCount, complaintCount] = await Promise.all([
    Category.countDocuments({ department: department._id }),
    User.countDocuments({ department: department._id }),
    Complaint.countDocuments({ department: department._id }),
  ]);

  if (categoryCount > 0 || officerCount > 0 || complaintCount > 0) {
    throw new AppError(
      'Cannot delete department because it has linked categories, officers, or complaints.',
      400
    );
  }

  await department.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Department deleted successfully.',
  });
});

module.exports = {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
