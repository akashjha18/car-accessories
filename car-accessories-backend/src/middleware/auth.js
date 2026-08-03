const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');

/**
 * Protects admin routes. Expects: Authorization: Bearer <token>
 * On success, attaches the decoded payload to req.admin for use in controllers.
 */
function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authentication required. Please log in.'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded; // { id, email, role }
    next();
  } catch (err) {
    return next(new ApiError(401, 'Invalid or expired session. Please log in again.'));
  }
}

module.exports = { requireAdminAuth };
