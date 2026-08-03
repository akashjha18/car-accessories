const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

/**
 * All products, minimal fields, no pagination — used specifically by the
 * bulk stock-update table, which needs to show every product at once.
 * (Deliberately separate from Product.adminList, which stays paginated
 * at 20/page for the main product management table.)
 */
exports.allForBulkUpdate = async (req, res) => {
  const products = await prisma.product.findMany({
    select: { id: true, name: true, sku: true, image: true, stockQuantity: true, status: true },
    orderBy: { name: 'asc' },
  });

  res.json({ success: true, data: products });
};

const DEFAULT_LOW_STOCK_THRESHOLD = 5;

/**
 * List products at or below a stock threshold (default 5, adjustable via ?threshold=).
 */
exports.lowStock = async (req, res) => {
  const threshold = parseInt(req.query.threshold) || DEFAULT_LOW_STOCK_THRESHOLD;

  const products = await prisma.product.findMany({
    where: { stockQuantity: { lte: threshold }, status: { not: 'inactive' } },
    include: { category: { select: { name: true } } },
    orderBy: { stockQuantity: 'asc' },
  });

  res.json({ success: true, data: products, threshold });
};

/**
 * Full stock movement history for one product — every sale, restock,
 * adjustment, and return, most recent first.
 */
exports.historyForProduct = async (req, res) => {
  const productId = parseInt(req.params.productId);

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, name: true, sku: true, stockQuantity: true },
  });
  if (!product) throw new ApiError(404, 'Product not found.');

  const logs = await prisma.inventoryLog.findMany({
    where: { productId },
    include: { admin: { select: { name: true } }, variant: { select: { variantName: true, variantValue: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  res.json({
    success: true,
    data: {
      product,
      logs: logs.map((l) => ({
        id: l.id,
        changeType: l.changeType,
        quantityChange: l.quantityChange,
        quantityAfter: l.quantityAfter,
        note: l.note,
        adminName: l.admin?.name || 'System',
        variant: l.variant ? `${l.variant.variantName}: ${l.variant.variantValue}` : null,
        createdAt: l.createdAt,
      })),
    },
  });
};

/**
 * Recent inventory activity across ALL products — a general activity feed,
 * separate from any single product's history.
 */
exports.recentActivity = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const perPage = 30;

  const [logs, total] = await Promise.all([
    prisma.inventoryLog.findMany({
      include: {
        product: { select: { name: true, sku: true } },
        admin: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.inventoryLog.count(),
  ]);

  res.json({
    success: true,
    data: logs.map((l) => ({
      id: l.id,
      productName: l.product.name,
      sku: l.product.sku,
      changeType: l.changeType,
      quantityChange: l.quantityChange,
      quantityAfter: l.quantityAfter,
      note: l.note,
      adminName: l.admin?.name || 'System',
      createdAt: l.createdAt,
    })),
    pagination: { page, perPage, total, totalPages: Math.max(1, Math.ceil(total / perPage)) },
  });
};

/**
 * Bulk stock update — accepts an array of { productId, newStock, note }
 * and applies all of them atomically. Each change is logged individually
 * so the audit trail stays per-product and precise, even though the
 * update itself is submitted as one batch.
 */
exports.bulkUpdate = async (req, res) => {
  const { updates } = req.body;

  if (!Array.isArray(updates) || updates.length === 0) {
    throw new ApiError(422, 'Provide at least one stock update.');
  }

  for (const u of updates) {
    if (!u.productId || u.newStock === undefined || parseInt(u.newStock) < 0) {
      throw new ApiError(422, 'Each update needs a valid productId and a non-negative newStock.');
    }
  }

  const results = await prisma.$transaction(async (tx) => {
    const applied = [];

    for (const u of updates) {
      const productId = parseInt(u.productId);
      const newStock = parseInt(u.newStock);

      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product) continue; // skip silently rather than aborting the whole batch for one bad id

      const quantityChange = newStock - product.stockQuantity;
      if (quantityChange === 0) continue; // nothing actually changed for this row

      await tx.product.update({
        where: { id: productId },
        data: {
          stockQuantity: newStock,
          ...(newStock > 0 && product.status === 'out_of_stock' ? { status: 'active' } : {}),
          ...(newStock <= 0 && product.status === 'active' ? { status: 'out_of_stock' } : {}),
        },
      });

      await tx.inventoryLog.create({
        data: {
          productId,
          adminId: req.admin.id,
          changeType: 'adjustment',
          quantityChange,
          quantityAfter: newStock,
          note: u.note || 'Bulk stock update',
        },
      });

      applied.push({ productId, previousStock: product.stockQuantity, newStock });
    }

    return applied;
  });

  await prisma.activityLog.create({
    data: {
      adminId: req.admin.id,
      action: 'inventory.bulk_update',
      module: 'inventory',
      description: `Bulk-updated stock for ${results.length} product(s)`,
    },
  });

  res.json({ success: true, message: `Updated ${results.length} product(s).`, data: results });
};
