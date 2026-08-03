const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const adminAuthController = require('../controllers/adminAuthController');
const { requireAdminAuth } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');

router.post('/login', loginLimiter, asyncHandler(adminAuthController.login));
router.post('/logout', requireAdminAuth, asyncHandler(adminAuthController.logout));
router.get('/me', requireAdminAuth, asyncHandler(adminAuthController.me));

module.exports = router;
