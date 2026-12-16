const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT for the given user ID and role.
 */
const generateToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );

module.exports = generateToken;
