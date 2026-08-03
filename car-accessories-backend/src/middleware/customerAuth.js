const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');

/**
 * Protects customer routes (My Account, addresses, future orders).
 * Uses a DIFFERENT secret than admin auth (JWT_CUSTOMER_SECRET vs JWT_SECRET)
 * so a leaked or forged customer token can never be replayed against admin routes.
 */
function requireCustomerAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Please log in to continue.'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_CUSTOMER_SECRET);
    req.customer = decoded; // { id, email }
    next();
  } catch (err) {
    return next(new ApiError(401, 'Your session has expired. Please log in again.'));
  }
}

module.exports = { requireCustomerAuth };
