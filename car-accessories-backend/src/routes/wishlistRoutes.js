const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const wishlistController = require('../controllers/wishlistController');
const { requireCustomerAuth } = require('../middleware/customerAuth');

router.use(requireCustomerAuth);

router.get('/', asyncHandler(wishlistController.list));
router.get('/ids', asyncHandler(wishlistController.myProductIds));
router.post('/', asyncHandler(wishlistController.add));
router.delete('/:productId', asyncHandler(wishlistController.remove));

module.exports = router;
