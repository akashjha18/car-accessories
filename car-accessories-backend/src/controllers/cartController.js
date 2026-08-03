const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

/**
 * Cart ownership resolves to userId when logged in, sessionId otherwise.
 * Centralized here so every cart operation identifies "whose cart is this"
 * the same way — critical once checkout starts reading from this same cart.
 */
function cartOwnerWhere(req) {
  return req.customer ? { userId: req.customer.id } : { sessionId: req.guestSessionId };
}

/**
 * Shared shape for cart responses — items with product details plus
 * computed line totals and a grand total, so the frontend never has
 * to recompute pricing itself.
 */
async function buildCartResponse(ownerWhere) {
  const items = await prisma.cart.findMany({
    where: ownerWhere,
    include: {
      product: true,
      variant: true,
    },
    orderBy: { createdAt: 'asc' },
  });

  let grandTotal = 0;
  const formattedItems = items.map((item) => {
    const unitPrice = item.product.discountPrice
      ? parseFloat(item.product.discountPrice)
      : parseFloat(item.product.price);
    const variantAdjustment = item.variant ? parseFloat(item.variant.priceAdjustment) : 0;
    const lineTotal = (unitPrice + variantAdjustment) * item.quantity;
    grandTotal += lineTotal;

    return {
      id: item.id,
      quantity: item.quantity,
      unitPrice: unitPrice + variantAdjustment,
      lineTotal,
      product: {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        image: item.product.image,
        stockQuantity: item.product.stockQuantity,
        status: item.product.status,
      },
      variant: item.variant
        ? { id: item.variant.id, name: item.variant.variantName, value: item.variant.variantValue }
        : null,
    };
  });

  return {
    items: formattedItems,
    itemCount: formattedItems.reduce((sum, i) => sum + i.quantity, 0),
    grandTotal,
  };
}

exports.getCart = async (req, res) => {
  const cart = await buildCartResponse(cartOwnerWhere(req));
  res.json({ success: true, data: cart });
};

exports.addItem = async (req, res) => {
  const { productId, variantId, quantity } = req.body;
  const owner = cartOwnerWhere(req);
  const qty = parseInt(quantity) || 1;

  if (!productId || qty < 1) {
    throw new ApiError(422, 'A valid product and quantity are required.');
  }

  const product = await prisma.product.findFirst({
    where: { id: parseInt(productId), status: 'active' },
  });

  if (!product) throw new ApiError(404, 'Product not found or unavailable.');

  // Check if this exact product+variant is already in the cart — if so,
  // increment quantity instead of creating a duplicate row.
  const existing = await prisma.cart.findFirst({
    where: {
      ...owner,
      productId: product.id,
      variantId: variantId ? parseInt(variantId) : null,
    },
  });

  const desiredQuantity = (existing?.quantity || 0) + qty;

  if (desiredQuantity > product.stockQuantity) {
    throw new ApiError(422, `Only ${product.stockQuantity} in stock. You already have ${existing?.quantity || 0} in your cart.`);
  }

  if (existing) {
    await prisma.cart.update({
      where: { id: existing.id },
      data: { quantity: desiredQuantity },
    });
  } else {
    await prisma.cart.create({
      data: {
        ...owner,
        productId: product.id,
        variantId: variantId ? parseInt(variantId) : null,
        quantity: qty,
      },
    });
  }

  const cart = await buildCartResponse(owner);
  res.status(201).json({ success: true, data: cart });
};

exports.updateItem = async (req, res) => {
  const cartId = parseInt(req.params.id);
  const { quantity } = req.body;
  const qty = parseInt(quantity);
  const owner = cartOwnerWhere(req);

  if (!qty || qty < 1) {
    throw new ApiError(422, 'Quantity must be at least 1.');
  }

  // Ownership check — a customer/guest can only modify their own cart rows
  const cartItem = await prisma.cart.findFirst({
    where: { id: cartId, ...owner },
    include: { product: true },
  });

  if (!cartItem) throw new ApiError(404, 'Cart item not found.');

  if (qty > cartItem.product.stockQuantity) {
    throw new ApiError(422, `Only ${cartItem.product.stockQuantity} in stock.`);
  }

  await prisma.cart.update({ where: { id: cartId }, data: { quantity: qty } });

  const cart = await buildCartResponse(owner);
  res.json({ success: true, data: cart });
};

exports.removeItem = async (req, res) => {
  const cartId = parseInt(req.params.id);
  const owner = cartOwnerWhere(req);

  const cartItem = await prisma.cart.findFirst({ where: { id: cartId, ...owner } });
  if (!cartItem) throw new ApiError(404, 'Cart item not found.');

  await prisma.cart.delete({ where: { id: cartId } });

  const cart = await buildCartResponse(owner);
  res.json({ success: true, data: cart });
};

// Exported so the order controller can read/clear the same cart during checkout
exports.cartOwnerWhere = cartOwnerWhere;
exports.buildCartResponse = buildCartResponse;
