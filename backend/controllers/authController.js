const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorMiddleware');
const generateToken = require('../utils/generateToken');

/**
 * @desc    Register a new citizen account (always enforces role 'citizen')
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone = '' } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'citizen',
    phone,
    department: null,
  });

  const token = generateToken(user);

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    token,
    user,
  });
});

/**
 * @desc    Authenticate user and return JWT + user profile
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() })
    .select('+password')
    .populate('department', 'name description');

  if (!user || !(await user.matchPassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account is deactivated. Please contact an administrator.', 403);
  }

  const token = generateToken(user);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    token,
    user: user.toJSON(),
  });
});

/**
 * @desc    Get current logged-in user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

module.exports = { register, login, getMe };
