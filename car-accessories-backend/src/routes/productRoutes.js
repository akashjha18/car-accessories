const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const productController = require('../controllers/productController');
const { requireAdminAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ---- Public storefront routes ----
router.get('/', asyncHandler(productController.listActive));
router.get('/featured', asyncHandler(productController.getFeatured));
router.get('/slug/:slug', asyncHandler(productController.getBySlug));

// ---- Admin routes (protected) ----
router.get('/admin', requireAdminAuth, asyncHandler(productController.adminList));
router.get('/admin/:id', requireAdminAuth, asyncHandler(productController.adminGetById));
router.post('/admin', requireAdminAuth, upload.single('image'), asyncHandler(productController.adminCreate));
router.put('/admin/:id', requireAdminAuth, upload.single('image'), asyncHandler(productController.adminUpdate));
router.delete('/admin/:id', requireAdminAuth, asyncHandler(productController.adminDelete));

module.exports = router;
