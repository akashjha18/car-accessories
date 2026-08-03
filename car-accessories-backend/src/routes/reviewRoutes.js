const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const reviewController = require('../controllers/reviewController');
const { requireCustomerAuth } = require('../middleware/customerAuth');

router.get('/product/:productId', asyncHandler(reviewController.listForProduct));
router.get('/product/:productId/mine', requireCustomerAuth, asyncHandler(reviewController.myReviewForProduct));
router.post('/', requireCustomerAuth, asyncHandler(reviewController.create));

module.exports = router;
