const prisma = require('../config/db');

const LOW_STOCK_THRESHOLD = 5;

// Orders in these statuses represent real, committed revenue.
// 'pending' COD orders are included since stock is already committed;
// 'cancelled' and 'returned' are excluded since nothing was ultimately sold.
const REVENUE_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

exports.getSummary = async (req, res) => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalOrders,
    ordersToday,
    pendingOrders,
    revenueTodayAgg,
    revenueMonthAgg,
    revenueTotalAgg,
    lowStockProducts,
    recentOrders,
    topProductsRaw,
    totalCustomers,
    pendingReviews,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { createdAt: { gte: startOfToday } } }),
    prisma.order.count({ where: { orderStatus: 'pending' } }),
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfToday }, orderStatus: { in: REVENUE_STATUSES } },
      _sum: { totalAmount: true },
    }),
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfMonth }, orderStatus: { in: REVENUE_STATUSES } },
      _sum: { totalAmount: true },
    }),
    prisma.order.aggregate({
      where: { orderStatus: { in: REVENUE_STATUSES } },
      _sum: { totalAmount: true },
    }),
    prisma.product.findMany({
      where: { stockQuantity: { lte: LOW_STOCK_THRESHOLD }, status: { not: 'inactive' } },
      select: { id: true, name: true, sku: true, stockQuantity: true, image: true },
      orderBy: { stockQuantity: 'asc' },
      take: 10,
    }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: {
        id: true, orderNumber: true, totalAmount: true, orderStatus: true, paymentMethod: true, createdAt: true,
        user: { select: { name: true } },
        guestName: true,
      },
    }),
    prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    }),
    prisma.user.count(),
    prisma.review.count({ where: { status: 'pending' } }),
  ]);

  // Resolve product names for the top-sellers list
  const topProductIds = topProductsRaw.map((p) => p.productId);
  const topProductDetails = await prisma.product.findMany({
    where: { id: { in: topProductIds } },
    select: { id: true, name: true, image: true, price: true },
  });
  const topProducts = topProductsRaw.map((tp) => {
    const detail = topProductDetails.find((p) => p.id === tp.productId);
    return {
      productId: tp.productId,
      name: detail?.name || 'Unknown',
      image: detail?.image || null,
      price: detail?.price || 0,
      unitsSold: tp._sum.quantity,
    };
  });

  res.json({
    success: true,
    data: {
      totalOrders,
      ordersToday,
      pendingOrders,
      revenueToday: revenueTodayAgg._sum.totalAmount || 0,
      revenueThisMonth: revenueMonthAgg._sum.totalAmount || 0,
      revenueTotal: revenueTotalAgg._sum.totalAmount || 0,
      totalCustomers,
      pendingReviews,
      lowStockProducts,
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.user?.name || o.guestName || 'Guest',
        totalAmount: o.totalAmount,
        orderStatus: o.orderStatus,
        paymentMethod: o.paymentMethod,
        createdAt: o.createdAt,
      })),
      topProducts,
    },
  });
};
