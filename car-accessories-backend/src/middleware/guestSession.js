const ApiError = require('../utils/ApiError');

/**
 * Cart operations are identified by a guest session ID (a UUID generated
 * client-side and stored in localStorage) rather than a login, since
 * customer accounts don't exist yet (that's the next module).
 *
 * When customer auth is added, this will be extended to also accept a
 * logged-in userId and merge the guest cart into the account cart at
 * login time — the `cart` table already has both `sessionId` and `userId`
 * columns for exactly this reason.
 */
function requireGuestSession(req, res, next) {
  const sessionId = req.headers['x-guest-session'];

  if (!sessionId || typeof sessionId !== 'string' || sessionId.length > 128) {
    return next(new ApiError(400, 'Missing or invalid guest session.'));
  }

  req.guestSessionId = sessionId;
  next();
}

module.exports = { requireGuestSession };
