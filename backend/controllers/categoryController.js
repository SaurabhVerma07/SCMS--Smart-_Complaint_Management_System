const Category = require('../models/Category');
const Department = require('../models/Department');
const Complaint = require('../models/Complaint');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorMiddleware');
const escapeRegex = require('../utils/escapeRegex');

/**
 * @desc    List categories (optionally filtered by department)
 * @route   GET /api/categories  &  GET /api/admin/categories
 * @access  Public (read) / Admin
 */
const getCategories = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.department) {
    filter.department = req.query.department;
  }

  const categories = await Category.find(filter)
    .populate('department', 'name')
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: categories.length,
    categories,
  });
});

/**
 * @desc    Create a new category linked to a department
 * @route   POST /api/admin/categories
 * @access  Admin
 */
const createCategory = asyncHandler(async (req, res) => {
  const { name, description = '', department } = req.body;

  const dept = await Department.findById(department);
  if (!dept) {
    throw new AppError('Selected department does not exist.', 404);
  }

  const existing = await Category.findOne({
    name: { $regex: new RegExp(`^${escapeRegex(name.trim())}$`, 'i') },
  });
  if (existing) {
    throw new AppError('A category with this name already exists.', 409);
  }

  const category = await Category.create({
    name: name.trim(),
    description: description.trim(),
    department: dept._id,
  });

  const populated = await Category.findById(category._id).populate('department', 'name');

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category: populated,
  });
});

/**
 * @desc    Update a category
 * @route   PUT /api/admin/categories/:id
 * @access  Admin
 */
const updateCategory = asyncHandler(async (req, res) => {
  const { name, description, department } = req.body;
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  if (department) {
    const dept = await Department.findById(department);
    if (!dept) {
      throw new AppError('Selected department does not exist.', 404);
    }
    category.department = dept._id;
  }

  if (name && name.trim().toLowerCase() !== category.name.toLowerCase()) {
    const duplicate = await Category.findOne({
      _id: { $ne: category._id },
      name: { $regex: new RegExp(`^${escapeRegex(name.trim())}$`, 'i') },
    });
    if (duplicate) {
      throw new AppError('Another category with this name already exists.', 409);
    }
    category.name = name.trim();
  }

  if (description !== undefined) {
    category.description = description.trim();
  }

  await category.save();
  const populated = await Category.findById(category._id).populate('department', 'name');

  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    category: populated,
  });
});

/**
 * @desc    Delete a category (blocked if referenced by complaints)
 * @route   DELETE /api/admin/categories/:id
 * @access  Admin
 */
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  const complaintCount = await Complaint.countDocuments({ category: category._id });
  if (complaintCount > 0) {
    throw new AppError(
      'Cannot delete category because existing complaints reference it.',
      400
    );
  }

  await category.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
  });
});

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
