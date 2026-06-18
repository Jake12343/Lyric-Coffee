import { Router } from 'express';
import Stripe from 'stripe';
import { query } from '../db/index.js';
import { sendOrderConfirmation, sendSubscriptionConfirmation, sendInvoiceEmail } from '../services/email.js';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

async function generateInvoiceNumber() {
  const year = new Date().getFullYear();
  const { rows } = await query('SELECT COUNT(*)+1 as next FROM invoices WHERE created_at >= $1', [`${year}-01-01`]);
  return `LC-${year}-${String(rows[0].next).padStart(5, '0')}`;
}

router.post('/', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        if (session.payment_status !== 'paid') break;

        if (session.mode === 'payment') {
          const meta = session.metadata;
          const items = JSON.parse(meta.items || '[]');
          const customerId = meta.customer_id;

          const { rows: custRows } = await query('SELECT * FROM customers WHERE id=$1', [customerId]);
          const customer = custRows[0];
          if (!customer) break;

          // Fetch real amounts from stripe
          const shipping = session.shipping_cost?.amount_total ?? 0;
          const subtotal = session.amount_subtotal ?? 0;
          const total = session.amount_total ?? 0;
          const discount = (session.total_details?.amount_discount ?? 0);

          // Create order
          const { rows: orderRows } = await query(
            `INSERT INTO orders (customer_id,status,subtotal,discount_amount,shipping_amount,tax_amount,total,coupon_id,stripe_checkout_session_id,stripe_payment_intent_id,shipping_address)
             VALUES ($1,'paid',$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
            [
              customerId,
              subtotal / 100,
              discount / 100,
              shipping / 100,
              (total - subtotal + discount - shipping) / 100,
              total / 100,
              meta.coupon_id || null,
              session.id,
              session.payment_intent,
              session.shipping_details ? JSON.stringify(session.shipping_details) : null,
            ]
          );
          const order = orderRows[0];

          // Create order items & decrement inventory
          for (const item of items) {
            const { rows: pRows } = await query('SELECT * FROM products WHERE id=$1', [item.product_id]);
            const product = pRows[0];
            if (!product) continue;
            await query(
              `INSERT INTO order_items (order_id,product_id,product_name,product_image,quantity,unit_price,total_price)
               VALUES ($1,$2,$3,$4,$5,$6,$7)`,
              [order.id, product.id, product.name, product.image_url, item.quantity, product.price, product.price * item.quantity]
            );
            await query('UPDATE products SET inventory_count = GREATEST(0, inventory_count - $1) WHERE id=$2', [item.quantity, product.id]);
          }

          // Update coupon usage
          if (meta.coupon_id) {
            await query('UPDATE coupons SET uses_count = uses_count + 1 WHERE id=$1', [meta.coupon_id]);
          }

          // Create invoice
          const invoiceNumber = await generateInvoiceNumber();
          await query(
            `INSERT INTO invoices (customer_id,order_id,invoice_number,type,status,amount,total,paid_at)
             VALUES ($1,$2,$3,'one_time','paid',$4,$5,NOW())`,
            [customerId, order.id, invoiceNumber, total / 100, total / 100]
          );

          // Get order items for email
          const { rows: emailItems } = await query('SELECT * FROM order_items WHERE order_id=$1', [order.id]);
          await sendOrderConfirmation(customer, order, emailItems).catch(console.error);
        }

        if (session.mode === 'subscription') {
          const meta = session.metadata;
          const customerId = meta.customer_id;
          const planId = meta.plan_id;

          const { rows: custRows } = await query('SELECT * FROM customers WHERE id=$1', [customerId]);
          const { rows: planRows } = await query('SELECT * FROM subscription_plans WHERE id=$1', [planId]);
          const customer = custRows[0];
          const plan = planRows[0];
          if (!customer || !plan) break;

          // Subscription record created in customer.subscription.created or invoice.payment_succeeded
          await sendSubscriptionConfirmation(customer, plan).catch(console.error);
        }
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = event.data.object;
        const { rows: custRows } = await query('SELECT id FROM customers WHERE stripe_customer_id=$1', [sub.customer]);
        if (!custRows[0]) break;

        const planSlug = sub.metadata?.plan_slug;
        let planId = null;
        if (planSlug) {
          const { rows: planRows } = await query('SELECT id FROM subscription_plans WHERE slug=$1', [planSlug]);
          planId = planRows[0]?.id;
        }
        if (!planId) {
          const priceId = sub.items?.data[0]?.price?.id;
          if (priceId) {
            const { rows: planRows } = await query('SELECT id FROM subscription_plans WHERE stripe_price_id=$1', [priceId]);
            planId = planRows[0]?.id;
          }
        }

        await query(
          `INSERT INTO subscriptions (customer_id,plan_id,stripe_subscription_id,status,current_period_start,current_period_end,cancel_at_period_end)
           VALUES ($1,$2,$3,$4,to_timestamp($5),to_timestamp($6),$7)
           ON CONFLICT (stripe_subscription_id) DO UPDATE SET
             status=EXCLUDED.status, current_period_start=EXCLUDED.current_period_start,
             current_period_end=EXCLUDED.current_period_end, cancel_at_period_end=EXCLUDED.cancel_at_period_end,
             updated_at=NOW()`,
          [custRows[0].id, planId, sub.id, sub.status, sub.current_period_start, sub.current_period_end, sub.cancel_at_period_end]
        );
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object;
        await query(
          `UPDATE subscriptions SET status='cancelled', cancelled_at=NOW(), updated_at=NOW() WHERE stripe_subscription_id=$1`,
          [sub.id]
        );
        break;
      }

      case 'invoice.payment_succeeded': {
        const inv = event.data.object;
        if (inv.subscription) {
          const { rows: subRows } = await query('SELECT * FROM subscriptions WHERE stripe_subscription_id=$1', [inv.subscription]);
          if (!subRows[0]) break;
          const invoiceNumber = await generateInvoiceNumber();
          await query(
            `INSERT INTO invoices (customer_id,subscription_id,stripe_invoice_id,invoice_number,type,status,amount,total,paid_at,pdf_url)
             VALUES ($1,$2,$3,$4,'subscription','paid',$5,$6,NOW(),$7)
             ON CONFLICT DO NOTHING`,
            [subRows[0].customer_id, subRows[0].id, inv.id, invoiceNumber, inv.amount_paid / 100, inv.amount_paid / 100, inv.invoice_pdf]
          );
        }
        break;
      }

      case 'invoice.payment_failed': {
        const inv = event.data.object;
        if (inv.subscription) {
          await query(
            `UPDATE subscriptions SET status='past_due', updated_at=NOW() WHERE stripe_subscription_id=$1`,
            [inv.subscription]
          );
        }
        break;
      }
    }
  } catch (err) {
    console.error('Webhook handler error:', err);
  }

  res.json({ received: true });
});

export default router;
