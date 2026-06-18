import { Router } from 'express';
import { query } from '../db/index.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// My orders
router.get('/my', requireAuth, async (req, res) => {
  const { rows } = await query(
    `SELECT o.*,
      json_agg(json_build_object('product_name',oi.product_name,'quantity',oi.quantity,'unit_price',oi.unit_price,'total_price',oi.total_price,'product_image',oi.product_image)) as items
     FROM orders o
     LEFT JOIN order_items oi ON o.id=oi.order_id
     WHERE o.customer_id=$1
     GROUP BY o.id ORDER BY o.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});

// Single order
router.get('/:id', requireAuth, async (req, res) => {
  const { rows } = await query(
    `SELECT o.*,
      json_agg(json_build_object('product_name',oi.product_name,'quantity',oi.quantity,'unit_price',oi.unit_price,'total_price',oi.total_price,'product_image',oi.product_image)) as items
     FROM orders o
     LEFT JOIN order_items oi ON o.id=oi.order_id
     WHERE o.id=$1 AND (o.customer_id=$2 OR $3)
     GROUP BY o.id`,
    [req.params.id, req.user.id, req.user.is_admin]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Order not found' });
  res.json(rows[0]);
});

// Admin: all orders
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const offset = (page - 1) * limit;
  const params = [limit, offset];
  const whereClause = status ? `WHERE o.status=$3` : '';
  if (status) params.push(status);

  const { rows } = await query(
    `SELECT o.*, c.email, c.first_name, c.last_name
     FROM orders o LEFT JOIN customers c ON o.customer_id=c.id
     ${whereClause}
     ORDER BY o.created_at DESC LIMIT $1 OFFSET $2`,
    params
  );
  const countResult = await query(`SELECT COUNT(*) FROM orders o ${whereClause}`, status ? [status] : []);
  res.json({ orders: rows, total: parseInt(countResult.rows[0].count) });
});

// Admin: update order status
router.patch('/:id/status', requireAuth, requireAdmin, async (req, res) => {
  const { status } = req.body;
  const valid = ['pending','paid','processing','shipped','delivered','cancelled','refunded'];
  if (!valid.includes(status)) return res.status(400).json({ error: 'Invalid status' });

  const { rows } = await query(
    'UPDATE orders SET status=$1, updated_at=NOW() WHERE id=$2 RETURNING *',
    [status, req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Order not found' });
  res.json(rows[0]);
});

export default router;
