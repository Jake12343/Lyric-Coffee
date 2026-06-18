import { Router } from 'express';
import Stripe from 'stripe';
import { query } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { sendOrderConfirmation, sendInvoiceEmail } from '../services/email.js';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Validate coupon
router.post('/validate-coupon', async (req, res) => {
  const { code, subtotal } = req.body;
  try {
    const { rows } = await query(
      `SELECT * FROM coupons WHERE code=UPPER($1) AND is_active=true
       AND (expires_at IS NULL OR expires_at > NOW())
       AND (max_uses IS NULL OR uses_count < max_uses)`,
      [code]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Invalid or expired coupon' });
    const coupon = rows[0];
    if (subtotal < coupon.min_order_amount)
      return res.status(400).json({ error: `Minimum order $${coupon.min_order_amount} required` });
    const discount = coupon.discount_type === 'percentage'
      ? (subtotal * coupon.discount_value) / 100
      : coupon.discount_value;
    res.json({ coupon, discount: Math.min(discount, subtotal) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to validate coupon' });
  }
});

// Create Stripe checkout session for one-time purchase
router.post('/session', requireAuth, async (req, res) => {
  const { items, coupon_code, shipping_address } = req.body;
  if (!items?.length) return res.status(400).json({ error: 'Cart is empty' });

  try {
    // Verify products + inventory
    const productIds = items.map(i => i.product_id);
    const { rows: products } = await query(
      'SELECT * FROM products WHERE id = ANY($1) AND is_active=true',
      [productIds]
    );
    const productMap = Object.fromEntries(products.map(p => [p.id, p]));

    for (const item of items) {
      const p = productMap[item.product_id];
      if (!p) return res.status(400).json({ error: `Product not found: ${item.product_id}` });
      if (p.inventory_count < item.quantity)
        return res.status(400).json({ error: `Insufficient stock for ${p.name}` });
    }

    // Calculate totals
    let subtotal = items.reduce((sum, i) => sum + productMap[i.product_id].price * i.quantity, 0);
    let discountAmount = 0;
    let couponRow = null;

    if (coupon_code) {
      const { rows: cRows } = await query(
        `SELECT * FROM coupons WHERE code=UPPER($1) AND is_active=true AND (expires_at IS NULL OR expires_at>NOW()) AND (max_uses IS NULL OR uses_count<max_uses)`,
        [coupon_code]
      );
      if (cRows[0]) {
        couponRow = cRows[0];
        discountAmount = cRows[0].discount_type === 'percentage'
          ? (subtotal * cRows[0].discount_value) / 100
          : cRows[0].discount_value;
        discountAmount = Math.min(discountAmount, subtotal);
      }
    }

    const shippingAmount = subtotal >= 50 ? 0 : 5.99;
    const taxAmount = parseFloat(((subtotal - discountAmount) * 0.08).toFixed(2));
    const total = parseFloat((subtotal - discountAmount + shippingAmount + taxAmount).toFixed(2));

    // Get stripe customer id
    const { rows: custRows } = await query('SELECT stripe_customer_id FROM customers WHERE id=$1', [req.user.id]);
    const stripeCustomerId = custRows[0]?.stripe_customer_id;

    const lineItems = items.map(i => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: productMap[i.product_id].name,
          images: productMap[i.product_id].image_url ? [productMap[i.product_id].image_url] : [],
        },
        unit_amount: Math.round(productMap[i.product_id].price * 100),
      },
      quantity: i.quantity,
    }));

    const discounts = [];
    if (couponRow?.stripe_coupon_id) {
      discounts.push({ coupon: couponRow.stripe_coupon_id });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer: stripeCustomerId || undefined,
      customer_email: stripeCustomerId ? undefined : req.user.email,
      line_items: lineItems,
      discounts: discounts.length ? discounts : undefined,
      shipping_address_collection: { allowed_countries: ['US', 'CA', 'GB'] },
      shipping_options: [
        { shipping_rate_data: { type: 'fixed_amount', fixed_amount: { amount: Math.round(shippingAmount * 100), currency: 'usd' }, display_name: shippingAmount === 0 ? 'Free Shipping' : 'Standard Shipping' } }
      ],
      success_url: `${process.env.CLIENT_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/cart`,
      metadata: {
        customer_id: req.user.id,
        coupon_id: couponRow?.id || '',
        items: JSON.stringify(items.map(i => ({ product_id: i.product_id, quantity: i.quantity }))),
      },
      invoice_creation: { enabled: true },
    });

    res.json({ url: session.url, session_id: session.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Verify successful checkout
router.get('/success/:sessionId', requireAuth, async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId, {
      expand: ['line_items', 'invoice'],
    });
    if (session.payment_status !== 'paid') return res.status(400).json({ error: 'Payment not completed' });

    // Check if order already created
    const existing = await query('SELECT id FROM orders WHERE stripe_checkout_session_id=$1', [session.id]);
    if (existing.rows[0]) {
      const { rows } = await query('SELECT * FROM orders WHERE id=$1', [existing.rows[0].id]);
      return res.json(rows[0]);
    }

    res.json({ session_id: session.id, status: session.payment_status });
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify checkout' });
  }
});

export default router;
