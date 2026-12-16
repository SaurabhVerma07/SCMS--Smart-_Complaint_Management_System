const express = require('express');
const { getDepartments } = require('../controllers/departmentController');

const router = express.Router();

// Public read-only endpoint for registration and complaint submission dropdowns
router.get('/', getDepartments);

module.exports = router;
