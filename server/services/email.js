import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.EMAIL_FROM || 'noreply@lyriccoffee.com';

export async function sendOrderConfirmation(customer, order, items) {
  const itemRows = items.map(i =>
    `<tr><td style="padding:8px">${i.product_name} x${i.quantity}</td><td style="padding:8px;text-align:right">$${Number(i.total_price).toFixed(2)}</td></tr>`
  ).join('');

  await resend.emails.send({
    from: FROM,
    to: customer.email,
    subject: `Order Confirmed — Lyric Coffee #${order.id.slice(0,8).toUpperCase()}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#1a1a1a">Thanks for your order, ${customer.first_name}!</h2>
        <p>We're getting your coffee ready. You'll receive a shipping notification soon.</p>
        <table style="width:100%;border-collapse:collapse;margin:24px 0">
          <thead><tr style="background:#f5f5f5">
            <th style="padding:8px;text-align:left">Item</th>
            <th style="padding:8px;text-align:right">Total</th>
          </tr></thead>
          <tbody>${itemRows}</tbody>
          <tfoot>
            <tr><td style="padding:8px"><strong>Order Total</strong></td>
            <td style="padding:8px;text-align:right"><strong>$${Number(order.total).toFixed(2)}</strong></td></tr>
          </tfoot>
        </table>
        <p style="color:#666;font-size:14px">Order ID: ${order.id}</p>
        <p><a href="${process.env.CLIENT_URL}/account/orders/${order.id}" style="color:#c8a26b">View your order</a></p>
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0"/>
        <p style="color:#999;font-size:12px">Lyric Coffee — Crafted for the curious.</p>
      </div>`,
  });
}

export async function sendSubscriptionConfirmation(customer, plan) {
  await resend.emails.send({
    from: FROM,
    to: customer.email,
    subject: `You're subscribed to ${plan.name} — Lyric Coffee`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#1a1a1a">Welcome to ${plan.name}, ${customer.first_name}!</h2>
        <p>Your subscription is now active. Here's what's included:</p>
        <ul>${JSON.parse(plan.features || '[]').map(f => `<li>${f}</li>`).join('')}</ul>
        <p><a href="${process.env.CLIENT_URL}/account/subscriptions" style="color:#c8a26b">Manage your subscription</a></p>
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0"/>
        <p style="color:#999;font-size:12px">Lyric Coffee — Crafted for the curious.</p>
      </div>`,
  });
}

export async function sendPasswordReset(customer, resetUrl) {
  await resend.emails.send({
    from: FROM,
    to: customer.email,
    subject: 'Reset your Lyric Coffee password',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2>Password Reset Request</h2>
        <p>Hi ${customer.first_name}, click the button below to reset your password. This link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display:inline-block;background:#1a1a1a;color:#fff;padding:12px 24px;text-decoration:none;border-radius:4px;margin:16px 0">Reset Password</a>
        <p style="color:#666;font-size:14px">If you didn't request this, you can safely ignore this email.</p>
      </div>`,
  });
}

export async function sendInvoiceEmail(customer, invoice) {
  await resend.emails.send({
    from: FROM,
    to: customer.email,
    subject: `Invoice ${invoice.invoice_number} — Lyric Coffee`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2>Invoice ${invoice.invoice_number}</h2>
        <p>Hi ${customer.first_name}, your invoice for $${Number(invoice.total).toFixed(2)} is ${invoice.status}.</p>
        ${invoice.pdf_url ? `<p><a href="${invoice.pdf_url}" style="color:#c8a26b">Download PDF</a></p>` : ''}
      </div>`,
  });
}
