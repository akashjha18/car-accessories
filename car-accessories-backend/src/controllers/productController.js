const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const path = require('path');
const fs = require('fs');

/**
 * Convert a product name into a URL-safe slug, same logic as the PHP version.
 */
function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function ensureUniqueSlug(baseName, excludeId = null) {
  let slug = slugify(baseName);
  const originalSlug = slug;
  let counter = 1;

  while (true) {
    const existing = await prisma.product.findFirst({
      where: {
        slug,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
    if (!existing) break;
    slug = `${originalSlug}-${counter}`;
    counter++;
  }

  return slug;
}

// ================================================================
// STOREFRONT (public — only ever returns status: 'active')
// ================================================================

exports.listActive = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const perPage = 12;
  const { category_id, search, sort } = req.query;

  const where = {
    status: 'active',
    ...(category_id ? { categoryId: parseInt(category_id) } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search } },
            { shortDescription: { contains: search } },
          ],
        }
      : {}),
  };

  const orderBy =
    sort === 'price_asc'
      ? { price: 'asc' }
      : sort === 'price_desc'
      ? { price: 'desc' }
      : { createdAt: 'desc' };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.product.count({ where }),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: { page, perPage, total, totalPages: Math.max(1, Math.ceil(total / perPage)) },
  });
};

exports.getBySlug = async (req, res) => {
  const product = await prisma.product.findFirst({
    where: { slug: req.params.slug, status: 'active' },
    include: { category: true, brand: true },
  });

  if (!product) throw new ApiError(404, 'Product not found.');

  const related = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      status: 'active',
    },
    take: 4,
    orderBy: { createdAt: 'desc' },
  });

  res.json({ success: true, data: { product, related } });
};

exports.getFeatured = async (req, res) => {
  const limit = parseInt(req.query.limit) || 8;
  const products = await prisma.product.findMany({
    where: { status: 'active', isFeatured: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
  res.json({ success: true, data: products });
};

// ================================================================
// ADMIN (protected by requireAdminAuth middleware on the route)
// ================================================================

exports.adminList = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const perPage = 20;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.product.count(),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: { page, perPage, total, totalPages: Math.max(1, Math.ceil(total / perPage)) },
  });
};

exports.adminGetById = async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: parseInt(req.params.id) },
  });
  if (!product) throw new ApiError(404, 'Product not found.');
  res.json({ success: true, data: product });
};

exports.adminCreate = async (req, res) => {
  const {
    categoryId, brandId, name, sku, shortDescription, description,
    price, discountPrice, stockQuantity, isFeatured, status,
  } = req.body;

  if (!name || !sku || !categoryId || price === undefined) {
    throw new ApiError(422, 'Name, SKU, category, and price are required.');
  }

  if (discountPrice && parseFloat(discountPrice) >= parseFloat(price)) {
    throw new ApiError(422, 'Discount price must be lower than the regular price.');
  }

  const slug = await ensureUniqueSlug(name);

  const product = await prisma.product.create({
    data: {
      categoryId: parseInt(categoryId),
      brandId: brandId ? parseInt(brandId) : null,
      name,
      slug,
      sku,
      shortDescription: shortDescription || null,
      description: description || null,
      price: parseFloat(price),
      discountPrice: discountPrice ? parseFloat(discountPrice) : null,
      stockQuantity: parseInt(stockQuantity) || 0,
      image: req.file ? req.file.filename : null,
      isFeatured: isFeatured === 'true' || isFeatured === true,
      status: status || 'active',
    },
  });

  res.status(201).json({ success: true, data: product });
};

exports.adminUpdate = async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Product not found.');

  const {
    categoryId, brandId, name, sku, shortDescription, description,
    price, discountPrice, stockQuantity, isFeatured, status,
  } = req.body;

  if (discountPrice && parseFloat(discountPrice) >= parseFloat(price)) {
    throw new ApiError(422, 'Discount price must be lower than the regular price.');
  }

  const slug = name ? await ensureUniqueSlug(name, id) : existing.slug;

  const updated = await prisma.product.update({
    where: { id },
    data: {
      categoryId: categoryId ? parseInt(categoryId) : existing.categoryId,
      brandId: brandId ? parseInt(brandId) : null,
      name: name || existing.name,
      slug,
      sku: sku || existing.sku,
      shortDescription: shortDescription ?? existing.shortDescription,
      description: description ?? existing.description,
      price: price !== undefined ? parseFloat(price) : existing.price,
      discountPrice: discountPrice ? parseFloat(discountPrice) : null,
      stockQuantity: stockQuantity !== undefined ? parseInt(stockQuantity) : existing.stockQuantity,
      ...(req.file ? { image: req.file.filename } : {}),
      isFeatured: isFeatured === 'true' || isFeatured === true,
      status: status || existing.status,
    },
  });

  // Delete the old image file only after a successful update with a new image
  if (req.file && existing.image) {
    const oldPath = path.join(process.env.UPLOAD_DIR || 'uploads', existing.image);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }

  res.json({ success: true, data: updated });
};

exports.adminDelete = async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Product not found.');

  await prisma.product.delete({ where: { id } });

  if (existing.image) {
    const imgPath = path.join(process.env.UPLOAD_DIR || 'uploads', existing.image);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }

  res.json({ success: true, message: 'Product deleted.' });
};
