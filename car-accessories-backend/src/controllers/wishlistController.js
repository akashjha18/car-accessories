const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

exports.list = async (req, res) => {
  const items = await prisma.wishlist.findMany({
    where: { userId: req.customer.id },
    include: { product: true },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: items.map((w) => ({
      id: w.id,
      addedAt: w.createdAt,
      product: {
        id: w.product.id,
        name: w.product.name,
        slug: w.product.slug,
        image: w.product.image,
        price: w.product.price,
        discountPrice: w.product.discountPrice,
        stockQuantity: w.product.stockQuantity,
        status: w.product.status,
      },
    })),
  });
};

exports.add = async (req, res) => {
  const { productId } = req.body;
  const userId = req.customer.id;

  if (!productId) throw new ApiError(422, 'A product is required.');

  const product = await prisma.product.findUnique({ where: { id: parseInt(productId) } });
  if (!product) throw new ApiError(404, 'Product not found.');

  const existing = await prisma.wishlist.findFirst({
    where: { userId, productId: product.id },
  });

  if (!existing) {
    await prisma.wishlist.create({ data: { userId, productId: product.id } });
  }

  res.status(201).json({ success: true, message: 'Added to wishlist.' });
};

exports.remove = async (req, res) => {
  const productId = parseInt(req.params.productId);
  const userId = req.customer.id;

  await prisma.wishlist.deleteMany({ where: { userId, productId } });

  res.json({ success: true, message: 'Removed from wishlist.' });
};

/**
 * Returns just the list of product IDs the customer has wishlisted —
 * cheap to fetch on pages like Shop/Home to light up heart icons
 * without pulling full product data twice.
 */
exports.myProductIds = async (req, res) => {
  const items = await prisma.wishlist.findMany({
    where: { userId: req.customer.id },
    select: { productId: true },
  });

  res.json({ success: true, data: items.map((i) => i.productId) });
};
