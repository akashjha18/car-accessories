const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const adminUserController = require('../controllers/adminUserController');
const { requireAdminAuth } = require('../middleware/auth');

router.use(requireAdminAuth);

router.get('/', asyncHandler(adminUserController.list));
router.get('/:id', asyncHandler(adminUserController.getById));
router.put('/:id/block', asyncHandler(adminUserController.blockUser));

module.exports = router;
