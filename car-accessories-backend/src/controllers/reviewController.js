const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

// ================================================================
// PUBLIC (storefront)
// ================================================================

exports.listForProduct = async (req, res) => {
  const productId = parseInt(req.params.productId);

  const reviews = await prisma.review.findMany({
    where: { productId, status: 'approved' },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  });

  const ratingCounts = [1, 2, 3, 4, 5].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  const averageRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  res.json({
    success: true,
    data: {
      reviews: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        isVerifiedPurchase: r.isVerifiedPurchase,
        createdAt: r.createdAt,
        customerName: r.user.name,
      })),
      summary: {
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews: reviews.length,
        ratingCounts,
      },
    },
  });
};

// ================================================================
// CUSTOMER (protected)
// ================================================================

exports.create = async (req, res) => {
  const { productId, rating, title, comment } = req.body;
  const userId = req.customer.id;

  const ratingNum = parseInt(rating);
  if (!productId || !ratingNum || ratingNum < 1 || ratingNum > 5) {
    throw new ApiError(422, 'A product and a rating from 1 to 5 are required.');
  }

  const product = await prisma.product.findUnique({ where: { id: parseInt(productId) } });
  if (!product) throw new ApiError(404, 'Product not found.');

  // One review per customer per product
  const existing = await prisma.review.findFirst({ where: { productId: product.id, userId } });
  if (existing) throw new ApiError(422, 'You have already reviewed this product.');

  // Verified purchase: any of the customer's orders containing this product
  const purchasedItem = await prisma.orderItem.findFirst({
    where: { productId: product.id, order: { userId } },
    orderBy: { createdAt: 'desc' },
  });

  if (!purchasedItem) {
    throw new ApiError(403, 'You can only review products you have purchased.');
  }

  const review = await prisma.review.create({
    data: {
      productId: product.id,
      userId,
      orderItemId: purchasedItem.id,
      rating: ratingNum,
      title: title || null,
      comment: comment || null,
      isVerifiedPurchase: true,
      status: 'pending', // requires admin approval before showing publicly
    },
  });

  res.status(201).json({
    success: true,
    message: 'Thanks! Your review has been submitted and will appear once approved.',
    data: review,
  });
};

exports.myReviewForProduct = async (req, res) => {
  const productId = parseInt(req.params.productId);
  const review = await prisma.review.findFirst({
    where: { productId, userId: req.customer.id },
  });
  res.json({ success: true, data: review });
};

// ================================================================
// ADMIN (protected)
// ================================================================

exports.adminList = async (req, res) => {
  const { status } = req.query;
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const perPage = 20;

  const where = status ? { status } : {};

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      include: { user: { select: { name: true, email: true } }, product: { select: { name: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.review.count({ where }),
  ]);

  res.json({
    success: true,
    data: reviews,
    pagination: { page, perPage, total, totalPages: Math.max(1, Math.ceil(total / perPage)) },
  });
};

exports.adminUpdateStatus = async (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;

  if (!['pending', 'approved', 'rejected'].includes(status)) {
    throw new ApiError(422, 'Invalid status.');
  }

  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) throw new ApiError(404, 'Review not found.');

  const updated = await prisma.review.update({ where: { id }, data: { status } });
  res.json({ success: true, data: updated });
};

exports.adminDelete = async (req, res) => {
  const id = parseInt(req.params.id);
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) throw new ApiError(404, 'Review not found.');

  await prisma.review.delete({ where: { id } });
  res.json({ success: true, message: 'Review deleted.' });
};
