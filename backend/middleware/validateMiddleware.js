const fs = require('fs');
const { validationResult } = require('express-validator');

/**
 * Removes any files saved by multer during a failed request.
 */
const cleanupUploadedFiles = (req) => {
  const files = Array.isArray(req.files)
    ? req.files
    : req.file
      ? [req.file]
      : [];

  files.forEach((file) => {
    if (file?.path) {
      fs.unlink(file.path, () => {});
    }
  });
};

/**
 * Checks express-validator results and returns a 400 response if validation failed.
 */
const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    cleanupUploadedFiles(req);
    const errors = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return res.status(400).json({
      success: false,
      message: errors[0]?.message || 'Validation failed',
      errors,
    });
  }
  next();
};

module.exports = validateRequest;
