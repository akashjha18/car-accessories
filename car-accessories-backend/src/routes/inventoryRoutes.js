const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const inventoryController = require('../controllers/inventoryController');
const { requireAdminAuth } = require('../middleware/auth');

router.use(requireAdminAuth);

router.get('/low-stock', asyncHandler(inventoryController.lowStock));
router.get('/all-products', asyncHandler(inventoryController.allForBulkUpdate));
router.get('/activity', asyncHandler(inventoryController.recentActivity));
router.get('/product/:productId/history', asyncHandler(inventoryController.historyForProduct));
router.post('/bulk-update', asyncHandler(inventoryController.bulkUpdate));

module.exports = router;
