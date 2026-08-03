const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const reviewController = require('../controllers/reviewController');
const { requireAdminAuth } = require('../middleware/auth');

router.use(requireAdminAuth);

router.get('/', asyncHandler(reviewController.adminList));
router.put('/:id/status', asyncHandler(reviewController.adminUpdateStatus));
router.delete('/:id', asyncHandler(reviewController.adminDelete));

module.exports = router;
