const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const adminDashboardController = require('../controllers/adminDashboardController');
const { requireAdminAuth } = require('../middleware/auth');

router.use(requireAdminAuth);

router.get('/summary', asyncHandler(adminDashboardController.getSummary));

module.exports = router;
