const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const errorHandler = require('./middleware/errorHandler');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const adminAuthRoutes = require('./routes/adminAuthRoutes');
const cartRoutes = require('./routes/cartRoutes');
const customerAuthRoutes = require('./routes/customerAuthRoutes');
const addressRoutes = require('./routes/addressRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminOrderRoutes = require('./routes/adminOrderRoutes');
const adminUserRoutes = require('./routes/adminUserRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminReviewRoutes = require('./routes/adminReviewRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const adminDashboardRoutes = require('./routes/adminDashboardRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');

const app = express();

// ---- Security & core middleware ----
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
// Allow local dev hosts (5173, 5174) and any CLIENT_URL from env.
const allowedClientOrigins = [process.env.CLIENT_URL, 'http://localhost:5173', 'http://localhost:5174'].filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (like curl, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedClientOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Serve uploaded product images statically ----
app.use('/uploads', express.static(path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads')));

// ---- Health check ----
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API is running.' });
});

// ---- Routes ----
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/customer/auth', customerAuthRoutes);
app.use('/api/customer/addresses', addressRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin/reviews', adminReviewRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/admin/inventory', inventoryRoutes);

// ---- 404 handler (no route matched) ----
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// ---- Central error handler (must be last) ----
app.use(errorHandler);

module.exports = app;
