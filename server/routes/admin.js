import { Router } from 'express';
import { query } from '../db/index.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Dashboard stats
router.get('/stats', requireAuth, requireAdmin, async (req, res) => {
  try {
    const [revenue, orders, customers, activeSubs] = await Promise.all([
      query(`SELECT COALESCE(SUM(total),0) as total FROM orders WHERE status NOT IN ('cancelled','refunded')`),
      query(`SELECT COUNT(*) as total, status FROM orders GROUP BY status`),
      query(`SELECT COUNT(*) as total FROM customers WHERE is_admin=false`),
      query(`SELECT COUNT(*) as total FROM subscriptions WHERE status='active'`),
    ]);

    const ordersByStatus = {};
    orders.rows.forEach(r => { ordersByStatus[r.status] = parseInt(r.total); });

    res.json({
      total_revenue: parseFloat(revenue.rows[0].total),
      total_customers: parseInt(customers.rows[0].total),
      active_subscriptions: parseInt(activeSubs.rows[0].total),
      orders_by_status: ordersByStatus,
      total_orders: Object.values(ordersByStatus).reduce((a, b) => a + b, 0),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Recent activity
router.get('/activity', requireAuth, requireAdmin, async (req, res) => {
  const { rows: recentOrders } = await query(
    `SELECT o.id, o.total, o.status, o.created_at, c.email, c.first_name, c.last_name
     FROM orders o LEFT JOIN customers c ON o.customer_id=c.id
     ORDER BY o.created_at DESC LIMIT 10`
  );
  const { rows: recentCustomers } = await query(
    `SELECT id, email, first_name, last_name, created_at FROM customers ORDER BY created_at DESC LIMIT 5`
  );
  res.json({ recent_orders: recentOrders, recent_customers: recentCustomers });
});

// Customers list
router.get('/customers', requireAuth, requireAdmin, async (req, res) => {
  const { rows } = await query(
    `SELECT c.id, c.email, c.first_name, c.last_name, c.created_at,
      COUNT(DISTINCT o.id) as order_count,
      COALESCE(SUM(o.total),0) as lifetime_value,
      COUNT(DISTINCT s.id) as subscription_count
     FROM customers c
     LEFT JOIN orders o ON c.id=o.customer_id AND o.status NOT IN ('cancelled','refunded')
     LEFT JOIN subscriptions s ON c.id=s.customer_id AND s.status='active'
     WHERE c.is_admin=false
     GROUP BY c.id ORDER BY c.created_at DESC`
  );
  res.json(rows);
});

export default router;
