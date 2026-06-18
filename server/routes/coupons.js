import { Router } from 'express';
import Stripe from 'stripe';
import { query } from '../db/index.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const { rows } = await query('SELECT * FROM coupons ORDER BY created_at DESC');
  res.json(rows);
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { code, discount_type, discount_value, min_order_amount, max_uses, expires_at } = req.body;
  if (!code || !discount_type || !discount_value)
    return res.status(400).json({ error: 'Code, type, and value required' });

  try {
    // Create matching Stripe coupon
    const stripeCoupon = await stripe.coupons.create({
      id: `LYRIC_${code.toUpperCase()}`,
      ...(discount_type === 'percentage'
        ? { percent_off: discount_value }
        : { amount_off: Math.round(discount_value * 100), currency: 'usd' }),
      duration: 'once',
    });

    const { rows } = await query(
      `INSERT INTO coupons (code,discount_type,discount_value,min_order_amount,max_uses,expires_at,stripe_coupon_id)
       VALUES (UPPER($1),$2,$3,$4,$5,$6,$7) RETURNING *`,
      [code, discount_type, discount_value, min_order_amount || 0, max_uses || null, expires_at || null, stripeCoupon.id]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Coupon code already exists' });
    console.error(err);
    res.status(500).json({ error: 'Failed to create coupon' });
  }
});

router.patch('/:id/toggle', requireAuth, requireAdmin, async (req, res) => {
  const { rows } = await query(
    'UPDATE coupons SET is_active = NOT is_active WHERE id=$1 RETURNING *',
    [req.params.id]
  );
  res.json(rows[0]);
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  await query('DELETE FROM coupons WHERE id=$1', [req.params.id]);
  res.json({ message: 'Coupon deleted' });
});

export default router;
