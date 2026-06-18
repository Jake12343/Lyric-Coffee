import { Router } from 'express';
import { query } from '../db/index.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// My invoices
router.get('/my', requireAuth, async (req, res) => {
  const { rows } = await query(
    'SELECT * FROM invoices WHERE customer_id=$1 ORDER BY created_at DESC',
    [req.user.id]
  );
  res.json(rows);
});

// Admin: all invoices
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const { rows } = await query(
    `SELECT i.*, c.email, c.first_name, c.last_name
     FROM invoices i LEFT JOIN customers c ON i.customer_id=c.id
     ORDER BY i.created_at DESC LIMIT 100`
  );
  res.json(rows);
});

export default router;
