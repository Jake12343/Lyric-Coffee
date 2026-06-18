import { Router } from 'express';
import Stripe from 'stripe';
import { query } from '../db/index.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { sendSubscriptionConfirmation } from '../services/email.js';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Get subscription plans
router.get('/plans', async (req, res) => {
  const { rows } = await query('SELECT * FROM subscription_plans WHERE is_active=true ORDER BY price ASC');
  res.json(rows);
});

// My subscriptions
router.get('/my', requireAuth, async (req, res) => {
  const { rows } = await query(
    `SELECT s.*, sp.name as plan_name, sp.interval, sp.interval_count, sp.price as plan_price, sp.features
     FROM subscriptions s JOIN subscription_plans sp ON s.plan_id=sp.id
     WHERE s.customer_id=$1 ORDER BY s.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});

// Create subscription checkout
router.post('/checkout', requireAuth, async (req, res) => {
  const { plan_id } = req.body;
  if (!plan_id) return res.status(400).json({ error: 'Plan ID required' });

  try {
    const { rows: plans } = await query('SELECT * FROM subscription_plans WHERE id=$1 AND is_active=true', [plan_id]);
    if (!plans[0]) return res.status(404).json({ error: 'Plan not found' });
    const plan = plans[0];

    if (!plan.stripe_price_id)
      return res.status(400).json({ error: 'Subscription plan not configured in Stripe yet' });

    const { rows: custRows } = await query('SELECT stripe_customer_id FROM customers WHERE id=$1', [req.user.id]);
    const stripeCustomerId = custRows[0]?.stripe_customer_id;

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: stripeCustomerId || undefined,
      customer_email: stripeCustomerId ? undefined : req.user.email,
      line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
      success_url: `${process.env.CLIENT_URL}/account/subscriptions?success=true`,
      cancel_url: `${process.env.CLIENT_URL}/subscribe`,
      metadata: { customer_id: req.user.id, plan_id: plan.id },
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create subscription checkout' });
  }
});

// Cancel subscription
router.post('/:id/cancel', requireAuth, async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM subscriptions WHERE id=$1 AND customer_id=$2', [req.params.id, req.user.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Subscription not found' });

    await stripe.subscriptions.update(rows[0].stripe_subscription_id, { cancel_at_period_end: true });
    const updated = await query(
      'UPDATE subscriptions SET cancel_at_period_end=true, updated_at=NOW() WHERE id=$1 RETURNING *',
      [req.params.id]
    );
    res.json(updated.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

// Reactivate subscription
router.post('/:id/reactivate', requireAuth, async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM subscriptions WHERE id=$1 AND customer_id=$2', [req.params.id, req.user.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Subscription not found' });

    await stripe.subscriptions.update(rows[0].stripe_subscription_id, { cancel_at_period_end: false });
    const updated = await query(
      'UPDATE subscriptions SET cancel_at_period_end=false, updated_at=NOW() WHERE id=$1 RETURNING *',
      [req.params.id]
    );
    res.json(updated.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to reactivate subscription' });
  }
});

// Admin: all subscriptions
router.get('/admin/all', requireAuth, requireAdmin, async (req, res) => {
  const { rows } = await query(
    `SELECT s.*, c.email, c.first_name, c.last_name, sp.name as plan_name
     FROM subscriptions s
     JOIN customers c ON s.customer_id=c.id
     JOIN subscription_plans sp ON s.plan_id=sp.id
     ORDER BY s.created_at DESC`
  );
  res.json(rows);
});

export default router;
