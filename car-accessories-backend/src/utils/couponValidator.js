const ApiError = require('../utils/ApiError');

/**
 * Validates a coupon against the current order context and returns the
 * discount amount to apply. Throws ApiError with a user-facing message
 * on any failure — called inside the order transaction so an invalid
 * coupon aborts the whole checkout rather than silently ignoring it.
 */
async function validateAndCalculateDiscount(prisma, code, subtotal, userId) {
  const coupon = await prisma.coupon.findFirst({ where: { code, status: 'active' } });

  if (!coupon) throw new ApiError(422, 'Invalid or inactive coupon code.');

  const now = new Date();
  if (coupon.startsAt && now < coupon.startsAt) throw new ApiError(422, 'This coupon is not active yet.');
  if (coupon.expiresAt && now > coupon.expiresAt) throw new ApiError(422, 'This coupon has expired.');

  if (parseFloat(subtotal) < parseFloat(coupon.minOrderAmount)) {
    throw new ApiError(422, `This coupon requires a minimum order of ₹${coupon.minOrderAmount}.`);
  }

  if (coupon.usageLimit !== null) {
    const totalUsage = await prisma.couponUsage.count({ where: { couponId: coupon.id } });
    if (totalUsage >= coupon.usageLimit) throw new ApiError(422, 'This coupon has reached its usage limit.');
  }

  if (userId) {
    const userUsage = await prisma.couponUsage.count({ where: { couponId: coupon.id, userId } });
    if (userUsage >= coupon.usageLimitPerUser) {
      throw new ApiError(422, 'You have already used this coupon the maximum number of times.');
    }
  }

  let discount =
    coupon.type === 'percentage'
      ? (parseFloat(subtotal) * parseFloat(coupon.value)) / 100
      : parseFloat(coupon.value);

  if (coupon.maxDiscountAmount && discount > parseFloat(coupon.maxDiscountAmount)) {
    discount = parseFloat(coupon.maxDiscountAmount);
  }

  // Never let a discount exceed the subtotal itself
  discount = Math.min(discount, parseFloat(subtotal));

  return { coupon, discount };
}

module.exports = { validateAndCalculateDiscount };
