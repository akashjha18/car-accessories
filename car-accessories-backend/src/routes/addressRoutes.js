const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const addressController = require('../controllers/addressController');
const { requireCustomerAuth } = require('../middleware/customerAuth');

router.use(requireCustomerAuth);

router.get('/', asyncHandler(addressController.list));
router.post('/', asyncHandler(addressController.create));
router.put('/:id', asyncHandler(addressController.update));
router.delete('/:id', asyncHandler(addressController.remove));

module.exports = router;
