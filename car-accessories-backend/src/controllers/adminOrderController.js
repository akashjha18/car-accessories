const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

const VALID_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];

exports.list = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const perPage = 20;
  const { status, search } = req.query;

  const where = {
    ...(status ? { orderStatus: status } : {}),
    ...(search
      ? {
          OR: [
            { orderNumber: { contains: search } },
            { guestName: { contains: search } },
            { guestEmail: { contains: search } },
            { user: { name: { contains: search } } },
            { user: { email: { contains: search } } },
          ],
        }
      : {}),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { user: true, items: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.order.count({ where }),
  ]);

  res.json({
    success: true,
    data: orders,
    pagination: { page, perPage, total, totalPages: Math.max(1, Math.ceil(total / perPage)) },
  });
};

exports.getById = async (req, res) => {
  const id = parseInt(req.params.id);

  const order = await prisma.order.findUnique({
    where: { id },
    include: { user: true, items: true, address: true, payments: true, coupon: true },
  });

  if (!order) throw new ApiError(404, 'Order not found.');
  res.json({ success: true, data: order });
};

exports.updateStatus = async (req, res) => {
  const id = parseInt(req.params.id);
  const { status, trackingNumber } = req.body;

  if (!VALID_STATUSES.includes(status)) {
    throw new ApiError(422, 'Invalid order status.');
  }

  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) throw new ApiError(404, 'Order not found.');

  const isCancelling = status === 'cancelled' && order.orderStatus !== 'cancelled';

  const updated = await prisma.$transaction(async (tx) => {
    // Restore stock only when transitioning INTO cancelled (not if already cancelled)
    if (isCancelling) {
      for (const item of order.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) continue;

        const newStock = product.stockQuantity + item.quantity;

        await tx.product.update({
          where: { id: item.productId },
          data: {
            stockQuantity: newStock,
            ...(product.status === 'out_of_stock' && newStock > 0 ? { status: 'active' } : {}),
          },
        });

        await tx.inventoryLog.create({
          data: {
            productId: item.productId,
            variantId: item.variantId,
            adminId: req.admin.id,
            changeType: 'return',
            quantityChange: item.quantity,
            quantityAfter: newStock,
            note: `Order ${order.orderNumber} cancelled`,
          },
        });
      }
    }

    return tx.order.update({
      where: { id },
      data: {
        orderStatus: status,
        ...(trackingNumber !== undefined ? { trackingNumber } : {}),
      },
    });
  });

  await prisma.activityLog.create({
    data: {
      adminId: req.admin.id,
      action: 'order.status_updated',
      module: 'orders',
      description: `Order ${order.orderNumber} status changed to ${status}`,
    },
  });

  res.json({ success: true, data: updated });
};
