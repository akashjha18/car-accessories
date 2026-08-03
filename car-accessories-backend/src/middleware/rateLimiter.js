const rateLimit = require('express-rate-limit');

/**
 * Applied only to the login route. Limits to 5 attempts per IP per minute,
 * matching the 5-attempts/60-second lockout from the PHP version.
 */
const loginLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  message: { success: false, message: 'Too many login attempts. Please wait 60 seconds and try again.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Same limit, reused for customer login.
 */
const customerLoginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many login attempts. Please wait 60 seconds and try again.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Tighter limit on forgot-password — prevents using this endpoint to spam
 * an inbox with reset emails or to enumerate valid accounts via timing.
 */
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3,
  message: { success: false, message: 'Too many reset requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { loginLimiter, customerLoginLimiter, forgotPasswordLimiter };
