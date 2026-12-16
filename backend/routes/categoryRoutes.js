const express = require('express');
const { getCategories } = require('../controllers/categoryController');

const router = express.Router();

// Public read-only endpoint (supports ?department=<id> filtering)
router.get('/', getCategories);

module.exports = router;
