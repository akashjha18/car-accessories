const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(422, 'Email and password are required.');
  }

  const admin = await prisma.admin.findFirst({
    where: { email, status: 'active' },
  });

  // Generic error message on purpose — never reveal whether the email
  // exists or the password was wrong (prevents user enumeration).
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = jwt.sign(
    { id: admin.id, email: admin.email, role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  await prisma.admin.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });

  res.json({
    success: true,
    data: {
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
    },
  });
};

/**
 * With JWT, "logout" is handled client-side (deleting the stored token).
 * This endpoint exists for symmetry and to support future token-blacklisting
 * if you need server-side invalidation later.
 */
exports.logout = async (req, res) => {
  res.json({ success: true, message: 'Logged out.' });
};

exports.me = async (req, res) => {
  // req.admin was set by the requireAdminAuth middleware
  res.json({ success: true, data: req.admin });
};
