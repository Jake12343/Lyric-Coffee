import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import checkoutRoutes from './routes/checkout.js';
import orderRoutes from './routes/orders.js';
import subscriptionRoutes from './routes/subscriptions.js';
import invoiceRoutes from './routes/invoices.js';
import couponRoutes from './routes/coupons.js';
import adminRoutes from './routes/admin.js';
import webhookRoutes from './routes/webhook.js';

console.log("--- DIANOSTIC ENV CHECK ---");
console.log("DB_USER:", process.env.DB_USER || "❌ NOT FOUND");
console.log("STRIPE_KEY EXISTS?:", process.env.STRIPE_SECRET_KEY ? "✅ YES" : "❌ NO");
console.log("---------------------------");

const app = express();
const PORT = process.env.PORT || 3001;

// Webhook route needs raw body BEFORE express.json()
app.use('/api/webhook', express.raw({ type: 'application/json' }), webhookRoutes);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

app.use('/api/', limiter);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
// Keep the process alive explicitly
setInterval(() => {}, 1000);
// Add this right above process.on lines near the bottom
app.use((err, req, res, next) => {
  console.error('❌ SERVER ERROR:', err.stack || err.message || err);
  res.status(500).json({ error: 'Internal Server Error', details: err.message });
});
// Add this at the very bottom of server/index.js
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception thrown:', error);
});
