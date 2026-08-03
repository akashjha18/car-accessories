const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { validateAndCalculateDiscount } = require('../utils/couponValidator');

// ---- Simple, hardcoded shipping/tax rules for now ----
// These belong in the `settings` table so admins can edit them without a
// code change — wire that up when the Admin Settings module is built.
const FREE_SHIPPING_THRESHOLD = 999;
const FLAT_SHIPPING_FEE = 49;
const TAX_RATE = 0; // e.g. 0.18 for 18% GST, once tax rules are defined

function calculateShipping(subtotal) {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
}

async function generateUniqueOrderNumber(tx) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const year = new Date().getFullYear();
    const rand = Math.floor(100000 + Math.random() * 900000);
    const candidate = `ORD-${year}-${rand}`;
    const existing = await tx.order.findUnique({ where: { orderNumber: candidate } });
    if (!existing) return candidate;
  }
  throw new ApiError(500, 'Could not generate order number. Please try again.');
}

function lineUnitPrice(product, variant) {
  const base = product.discountPrice ? parseFloat(product.discountPrice) : parseFloat(product.price);
  const adjustment = variant ? parseFloat(variant.priceAdjustment) : 0;
  return base + adjustment;
}

exports.createOrder = async (req, res) => {
  const {
    paymentMethod, couponCode, addressId, shippingAddress, saveAddress,
    guestName, guestEmail, guestPhone, notes,
  } = req.body;

  if (!['cod', 'razorpay'].includes(paymentMethod)) {
    throw new ApiError(422, 'A valid payment method is required.');
  }

  const isGuest = !req.customer;

  if (isGuest && (!guestName || !guestEmail || !guestPhone)) {
    throw new ApiError(422, 'Name, email, and phone are required for guest checkout.');
  }

  if (!addressId && !shippingAddress) {
    throw new ApiError(422, 'A shipping address is required.');
  }

  const cartWhere = req.customer ? { userId: req.customer.id } : { sessionId: req.guestSessionId };

  const order = await prisma.$transaction(async (tx) => {
    // ---- 1. Load cart fresh, inside the transaction ----
    const cartItems = await tx.cart.findMany({
      where: cartWhere,
      include: { product: true, variant: true },
    });

    if (cartItems.length === 0) {
      throw new ApiError(422, 'Your cart is empty.');
    }

    // ---- 2. Re-validate stock for every item at commit time ----
    for (const item of cartItems) {
      if (item.product.status !== 'active') {
        throw new ApiError(422, `${item.product.name} is no longer available.`);
      }
      if (item.quantity > item.product.stockQuantity) {
        throw new ApiError(422, `Only ${item.product.stockQuantity} of ${item.product.name} left in stock.`);
      }
    }

    // ---- 3. Resolve/create the shipping address ----
    let resolvedAddressId;

    if (addressId) {
      const address = await tx.address.findFirst({
        where: { id: parseInt(addressId), userId: req.customer?.id, status: 'active' },
      });
      if (!address) throw new ApiError(404, 'Selected address not found.');
      resolvedAddressId = address.id;
    } else {
      const { fullName, phone, addressLine1, addressLine2, city, state, pincode, country } = shippingAddress;
      if (!fullName || !phone || !addressLine1 || !city || !state || !pincode) {
        throw new ApiError(422, 'Shipping address is incomplete.');
      }
      const newAddress = await tx.address.create({
        data: {
          userId: req.customer?.id || null,
          fullName, phone, addressLine1,
          addressLine2: addressLine2 || null,
          city, state, pincode,
          country: country || 'India',
          isDefault: false,
        },
      });
      resolvedAddressId = newAddress.id;

      // Optionally save this new address to the logged-in customer's address book
      if (req.customer && saveAddress) {
        // already saved via the create above since userId was set — nothing more to do
      }
    }

    // ---- 4. Compute pricing ----
    const subtotal = cartItems.reduce(
      (sum, item) => sum + lineUnitPrice(item.product, item.variant) * item.quantity,
      0
    );

    let discountAmount = 0;
    let couponId = null;

    if (couponCode) {
      const { coupon, discount } = await validateAndCalculateDiscount(tx, couponCode, subtotal, req.customer?.id);
      discountAmount = discount;
      couponId = coupon.id;
    }

    const shippingAmount = calculateShipping(subtotal - discountAmount);
    const taxAmount = (subtotal - discountAmount) * TAX_RATE;
    const totalAmount = subtotal - discountAmount + shippingAmount + taxAmount;

    // ---- 5. Create the order ----
    const orderNumber = await generateUniqueOrderNumber(tx);

    const createdOrder = await tx.order.create({
      data: {
        orderNumber,
        userId: req.customer?.id || null,
        addressId: resolvedAddressId,
        couponId,
        guestName: isGuest ? guestName : null,
        guestEmail: isGuest ? guestEmail : null,
        guestPhone: isGuest ? guestPhone : null,
        subtotal,
        discountAmount,
        shippingAmount,
        taxAmount,
        totalAmount,
        paymentMethod,
        orderStatus: 'pending',
        notes: notes || null,
      },
    });

    // ---- 6. Create order items, deduct stock, log inventory changes ----
    for (const item of cartItems) {
      const unitPrice = lineUnitPrice(item.product, item.variant);

      await tx.orderItem.create({
        data: {
          orderId: createdOrder.id,
          productId: item.product.id,
          variantId: item.variantId,
          productName: item.product.name,
          sku: item.product.sku,
          quantity: item.quantity,
          unitPrice,
          totalPrice: unitPrice * item.quantity,
        },
      });

      const newStock = item.product.stockQuantity - item.quantity;

      await tx.product.update({
        where: { id: item.product.id },
        data: {
          stockQuantity: newStock,
          ...(newStock <= 0 ? { status: 'out_of_stock' } : {}),
        },
      });

      await tx.inventoryLog.create({
        data: {
          productId: item.product.id,
          variantId: item.variantId,
          changeType: 'sale',
          quantityChange: -item.quantity,
          quantityAfter: newStock,
          note: `Order ${orderNumber}`,
        },
      });
    }

    // ---- 7. Record coupon usage ----
    if (couponId) {
      await tx.couponUsage.create({
        data: {
          couponId,
          userId: req.customer?.id || null,
          orderId: createdOrder.id,
          discountApplied: discountAmount,
        },
      });
    }

    // ---- 8. Create a payment record (pending for both COD and Razorpay at this point) ----
    await tx.payment.create({
      data: {
        orderId: createdOrder.id,
        paymentMethod,
        amount: totalAmount,
        currency: 'INR',
        paymentStatus: 'pending',
      },
    });

    // ---- 9. Clear the cart ----
    await tx.cart.deleteMany({ where: cartWhere });

    return tx.order.findUnique({
      where: { id: createdOrder.id },
      include: { items: true, address: true },
    });
  });

  res.status(201).json({ success: true, data: order });
};

exports.getOrderById = async (req, res) => {
  const id = parseInt(req.params.id);

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, address: true, payments: true },
  });

  if (!order) throw new ApiError(404, 'Order not found.');

  // Ownership check: logged-in customers can only view their own orders.
  // Guests can view an order right after placing it (no durable link/auth
  // exists for guests yet — this is a known limitation until guest order
  // lookup-by-email is added).
  if (req.customer && order.userId !== req.customer.id) {
    throw new ApiError(403, 'You do not have access to this order.');
  }

  res.json({ success: true, data: order });
};

exports.myOrders = async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.customer.id },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ success: true, data: orders });
};
