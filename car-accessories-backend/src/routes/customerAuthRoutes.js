const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const customerAuthController = require('../controllers/customerAuthController');
const { requireCustomerAuth } = require('../middleware/customerAuth');
const { customerLoginLimiter, forgotPasswordLimiter } = require('../middleware/rateLimiter');

router.post('/register', asyncHandler(customerAuthController.register));
router.post('/login', customerLoginLimiter, asyncHandler(customerAuthController.login));
router.get('/me', requireCustomerAuth, asyncHandler(customerAuthController.me));
router.post('/forgot-password', forgotPasswordLimiter, asyncHandler(customerAuthController.forgotPassword));
router.post('/reset-password', asyncHandler(customerAuthController.resetPassword));

module.exports = router;
