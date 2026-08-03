const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const adminOrderController = require('../controllers/adminOrderController');
const { requireAdminAuth } = require('../middleware/auth');

router.use(requireAdminAuth);

router.get('/', asyncHandler(adminOrderController.list));
router.get('/:id', asyncHandler(adminOrderController.getById));
router.put('/:id/status', asyncHandler(adminOrderController.updateStatus));

module.exports = router;
