const jwt = require('jsonwebtoken');

/**
 * Unlike requireCustomerAuth, this NEVER rejects the request — it just
 * attaches req.customer if a valid token is present, or leaves it null
 * for guests. Used on cart/checkout routes that must work both ways.
 */
function optionalCustomerAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      req.customer = jwt.verify(token, process.env.JWT_CUSTOMER_SECRET);
    } catch (err) {
      req.customer = null; // invalid/expired token — treat as guest rather than erroring
    }
  } else {
    req.customer = null;
  }

  next();
}

module.exports = { optionalCustomerAuth };
