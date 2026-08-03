const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { sendMail } = require('../utils/mailer');

function issueToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_CUSTOMER_SECRET,
    { expiresIn: process.env.JWT_CUSTOMER_EXPIRES_IN || '30d' }
  );
}

/**
 * Reassign any guest cart rows (identified by the X-Guest-Session header)
 * to the now-logged-in user, so items added before login/registration
 * aren't lost. If the user already has cart rows for the same product,
 * quantities are merged instead of duplicated.
 */
async function mergeGuestCart(userId, guestSessionId) {
  if (!guestSessionId) return;

  const guestItems = await prisma.cart.findMany({ where: { sessionId: guestSessionId } });
  if (guestItems.length === 0) return;

  for (const item of guestItems) {
    const existing = await prisma.cart.findFirst({
      where: { userId, productId: item.productId, variantId: item.variantId },
    });

    if (existing) {
      await prisma.cart.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + item.quantity },
      });
      await prisma.cart.delete({ where: { id: item.id } });
    } else {
      await prisma.cart.update({
        where: { id: item.id },
        data: { userId, sessionId: null },
      });
    }
  }
}

exports.register = async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(422, 'Name, email, and password are required.');
  }
  if (password.length < 6) {
    throw new ApiError(422, 'Password must be at least 6 characters.');
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword, phone: phone || null },
  });

  await mergeGuestCart(user.id, req.headers['x-guest-session']);

  const token = issueToken(user);
  res.status(201).json({
    success: true,
    data: { token, user: { id: user.id, name: user.name, email: user.email } },
  });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(422, 'Email and password are required.');
  }

  const user = await prisma.user.findFirst({ where: { email, status: 'active' } });

  // Generic message — never reveal whether the email exists (prevents enumeration)
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  await mergeGuestCart(user.id, req.headers['x-guest-session']);

  const token = issueToken(user);
  res.json({
    success: true,
    data: { token, user: { id: user.id, name: user.name, email: user.email } },
  });
};

exports.me = async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.customer.id },
    select: { id: true, name: true, email: true, phone: true, createdAt: true },
  });
  if (!user) throw new ApiError(404, 'Account not found.');
  res.json({ success: true, data: user });
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(422, 'Email is required.');

  const user = await prisma.user.findUnique({ where: { email } });

  // Always return a generic success message, whether or not the email
  // exists — prevents attackers from using this endpoint to discover
  // which emails have accounts.
  const genericResponse = {
    success: true,
    message: 'If an account exists with that email, a reset link has been sent.',
  };

  if (!user) {
    return res.json(genericResponse);
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetToken: hashedToken,
      resetTokenExpires: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    },
  });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${rawToken}&email=${encodeURIComponent(email)}`;

  try {
    await sendMail({
      to: user.email,
      subject: 'Reset your password — Car Accessories',
      html: `
        <p>Hi ${user.name},</p>
        <p>Click the link below to reset your password. This link expires in 1 hour.</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
        <p>If you didn't request this, you can safely ignore this email.</p>
      `,
    });
  } catch (err) {
    console.error('Failed to send reset email:', err.message);
    // Don't leak email-sending failures to the client — still return generic success
  }

  res.json(genericResponse);
};

exports.resetPassword = async (req, res) => {
  const { email, token, password } = req.body;

  if (!email || !token || !password) {
    throw new ApiError(422, 'Email, token, and new password are required.');
  }
  if (password.length < 6) {
    throw new ApiError(422, 'Password must be at least 6 characters.');
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await prisma.user.findFirst({
    where: {
      email,
      resetToken: hashedToken,
      resetTokenExpires: { gt: new Date() },
    },
  });

  if (!user) {
    throw new ApiError(400, 'This reset link is invalid or has expired.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword, resetToken: null, resetTokenExpires: null },
  });

  res.json({ success: true, message: 'Password reset successfully. You can now log in.' });
};
