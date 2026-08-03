const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const cartController = require('../controllers/cartController');
const { requireGuestSession } = require('../middleware/guestSession');
const { optionalCustomerAuth } = require('../middleware/optionalCustomerAuth');

// Order matters: decode the customer token first (if any), then require
// a guest session ID as the fallback identity for anyone not logged in.
router.use(optionalCustomerAuth);
router.use(requireGuestSession);

router.get('/', asyncHandler(cartController.getCart));
router.post('/', asyncHandler(cartController.addItem));
router.put('/:id', asyncHandler(cartController.updateItem));
router.delete('/:id', asyncHandler(cartController.removeItem));

module.exports = router;
