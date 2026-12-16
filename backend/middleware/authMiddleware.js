const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('./asyncHandler');
const { AppError } = require('./errorMiddleware');

/**
 * Verifies the Bearer JWT token and attaches the active user to req.user.
 */
const protect = asyncHandler(async (req, _res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new AppError('Not authorized. Please log in.', 401);
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).populate('department', 'name description');

  if (!user) {
    throw new AppError('User belonging to this token no longer exists.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact an administrator.', 403);
  }

  req.user = user;
  next();
});

/**
 * Restricts route access to users whose role matches one of the allowed roles.
 */
const authorizeRoles = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new AppError(
      `Access denied. Role '${req.user?.role || 'unknown'}' is not authorized to access this resource.`,
      403
    );
  }
  next();
};

module.exports = { protect, authorizeRoles };
