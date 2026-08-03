const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const orderController = require('../controllers/orderController');
const { requireGuestSession } = require('../middleware/guestSession');
const { optionalCustomerAuth } = require('../middleware/optionalCustomerAuth');
const { requireCustomerAuth } = require('../middleware/customerAuth');

// Must come before the generic '/:id' route below
router.get('/mine', requireCustomerAuth, asyncHandler(orderController.myOrders));

router.post('/', optionalCustomerAuth, requireGuestSession, asyncHandler(orderController.createOrder));
router.get('/:id', optionalCustomerAuth, asyncHandler(orderController.getOrderById));

module.exports = router;
