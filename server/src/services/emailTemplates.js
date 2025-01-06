import { env } from '../config/env.js';

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

const layout = ({ heading, preheader = '', content, button, footnote = '' }) => `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${heading}</title>
  </head>
  <body style="margin:0;padding:0;background:#f5f2ec;font-family:Arial,Helvetica,sans-serif;color:#151515;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f2ec;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #ece5d9;">
            <tr>
              <td style="background:#111111;padding:26px 36px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td>
                      <a href="${env.clientUrl}" style="color:#ffffff;text-decoration:none;font-size:22px;letter-spacing:1px;font-weight:bold;">
                        DINE&nbsp;<span style="color:#c9a87c;">MARKET</span>
                      </a>
                    </td>
                    <td align="right">
                      <span style="color:#9b9b9b;font-size:11px;letter-spacing:2px;text-transform:uppercase;">Modern essentials</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="height:4px;background:#c9a87c;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:40px 36px 12px;">
                <h1 style="margin:0 0 18px;font-size:26px;line-height:1.25;color:#111111;font-weight:700;">${heading}</h1>
                <div style="font-size:15px;line-height:1.7;color:#4a4a4a;">${content}</div>
              </td>
            </tr>
            ${
              button
                ? `<tr><td style="padding:12px 36px 34px;">
                    <a href="${button.url}" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:999px;font-size:14px;font-weight:bold;letter-spacing:.4px;">${button.label}</a>
                  </td></tr>`
                : '<tr><td style="padding-bottom:24px;"></td></tr>'
            }
            <tr>
              <td style="padding:24px 36px 30px;border-top:1px solid #eee7db;background:#fcfaf6;">
                ${footnote ? `<p style="margin:0 0 12px;font-size:12px;line-height:1.6;color:#8a8378;">${footnote}</p>` : ''}
                <p style="margin:0;font-size:12px;line-height:1.6;color:#8a8378;">
                  ${env.storeName} · Thoughtfully curated everyday essentials.<br />
                  Need help? Reply to this email or contact us at ${
                    env.mail.storeEmail || 'support@dinemarket.com'
                  }.
                </p>
                <p style="margin:12px 0 0;font-size:11px;color:#b3aa9c;">© ${new Date().getFullYear()} Dine Market. All rights reserved.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

export const welcomeEmail = ({ name }) => ({
  subject: 'Welcome to Dine Market',
  html: layout({
    heading: `Welcome, ${name.split(' ')[0]} 👋`,
    preheader: 'Your Dine Market account is ready.',
    content: `
      <p style="margin:0 0 14px;">We're glad you're here. Your account is ready for a wardrobe upgrade —
      discover new arrivals, timeless staples and pieces made to be worn on repeat.</p>
      <p style="margin:0;color:#7a7368;">As a member, you'll be the first to hear about drops and private offers.</p>
    `,
    button: { url: `${env.clientUrl}/shop`, label: 'Start shopping' },
  }),
  text: `Welcome to Dine Market, ${name}! Your account is ready. Start shopping: ${env.clientUrl}/shop`,
});

export const orderConfirmationEmail = ({ name, order }) => {
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #f0ebe2;">
          <table role="presentation" cellspacing="0" cellpadding="0">
            <tr>
              ${
                item.image
                  ? `<td style="padding-right:12px;"><img src="${item.image}" alt="" width="52" height="64" style="border-radius:8px;object-fit:cover;background:#f3efea;" /></td>`
                  : ''
              }
              <td>
                <p style="margin:0;font-size:14px;font-weight:bold;color:#222;">${item.title}</p>
                <p style="margin:4px 0 0;font-size:12px;color:#8a8378;">Qty ${item.quantity}${
                  item.size ? ` · Size ${item.size}` : ''
                }</p>
              </td>
            </tr>
          </table>
        </td>
        <td align="right" style="padding:12px 0;border-bottom:1px solid #f0ebe2;font-size:14px;color:#222;">
          ${money(item.price * item.quantity)}
        </td>
      </tr>`
    )
    .join('');

  return {
    subject: `Order ${order.orderNumber} confirmed — Dine Market`,
    html: layout({
      heading: `Thank you for your order, ${name.split(' ')[0]}!`,
      preheader: `Order ${order.orderNumber} is confirmed.`,
      content: `
        <p style="margin:0 0 6px;">Your order <strong>#${order.orderNumber}</strong> has been received and is now being prepared.</p>
        <p style="margin:0 0 26px;color:#7a7368;">You'll receive another email when it ships.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          ${rows}
          <tr>
            <td style="padding:14px 0 0;font-size:13px;color:#7a7368;">Subtotal</td>
            <td align="right" style="padding:14px 0 0;font-size:13px;color:#222;">${money(order.subtotal)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;font-size:13px;color:#7a7368;">Shipping</td>
            <td align="right" style="padding:6px 0;font-size:13px;color:#222;">${
              order.shipping === 0 ? 'Free' : money(order.shipping)
            }</td>
          </tr>
          <tr>
            <td style="padding:8px 0 0;border-top:1px solid #e8e0d3;font-size:15px;font-weight:bold;color:#111;">Total</td>
            <td align="right" style="padding:8px 0 0;border-top:1px solid #e8e0d3;font-size:15px;font-weight:bold;color:#111;">${money(order.total)}</td>
          </tr>
        </table>
        <div style="margin-top:28px;padding:18px;border-radius:12px;background:#faf7f1;">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#a2957f;">Shipping to</p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#333;">
            ${order.customerName}<br />
            ${order.address}<br />
            ${order.city}${order.postalCode ? `, ${order.postalCode}` : ''}<br />
            ${order.country}<br />
            ${order.phone}
          </p>
        </div>
        <p style="margin:24px 0 0;font-size:13px;color:#7a7368;">Payment method: ${
          order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Card on delivery'
        }</p>
      `,
      button: { url: `${env.clientUrl}/account/orders`, label: 'View your orders' },
    }),
    text: `Thank you for your order ${order.orderNumber}. Total: ${money(order.total)}. View orders: ${env.clientUrl}/account/orders`,
  };
};

export const newsletterWelcomeEmail = () => ({
  subject: 'You’re on the list — Dine Market',
  html: layout({
    heading: 'You’re on the list ✨',
    preheader: 'Welcome to the Dine Market newsletter.',
    content: `
      <p style="margin:0 0 14px;">Thanks for subscribing. Look out for new drops, styling notes and member-only offers —
      we keep it good, never noisy.</p>
      <p style="margin:0;color:#7a7368;">Here's a little something to get you started: use code <strong style="color:#111;">WELCOME10</strong> for 10% off your first order.</p>
    `,
    button: { url: `${env.clientUrl}/shop`, label: 'Explore the collection' },
  }),
  text: `You're subscribed to Dine Market. Use WELCOME10 for 10% off. ${env.clientUrl}/shop`,
});

export const passwordResetEmail = ({ name, resetUrl }) => ({
  subject: 'Reset your Dine Market password',
  html: layout({
    heading: 'Reset your password',
    preheader: 'A password reset was requested for your account.',
    content: `
      <p style="margin:0 0 14px;">Hi ${name.split(' ')[0]}, we received a request to reset your password.</p>
      <p style="margin:0 0 14px;">Click the button below to choose a new one. This link is valid for <strong>1 hour</strong>.</p>
      <p style="margin:0;color:#7a7368;">If you didn't request this, you can safely ignore this email — your password won't change.</p>
    `,
    button: { url: resetUrl, label: 'Choose a new password' },
    footnote: `If the button doesn't work, copy this link into your browser:<br />${resetUrl}`,
  }),
  text: `Reset your Dine Market password (valid 1 hour): ${resetUrl}`,
});

export const contactConfirmationEmail = ({ name }) => ({
  subject: 'We received your message — Dine Market',
  html: layout({
    heading: `Thanks for reaching out, ${name.split(' ')[0]}`,
    preheader: 'Our team will get back to you shortly.',
    content: `
      <p style="margin:0 0 14px;">Your message has landed safely with our team. We usually reply within one business day.</p>
      <p style="margin:0;color:#7a7368;">In the meantime, feel free to keep browsing new arrivals.</p>
    `,
    button: { url: `${env.clientUrl}/shop`, label: 'Continue shopping' },
  }),
  text: `Thanks for contacting Dine Market, ${name}. We'll reply within one business day.`,
});

export const contactNotificationEmail = ({ name, email, subject, message }) => ({
  subject: `New contact message: ${subject}`,
  html: layout({
    heading: 'New contact message',
    preheader: `Message from ${name}`,
    content: `
      <p style="margin:0 0 6px;"><strong>From:</strong> ${name} &lt;${email}&gt;</p>
      <p style="margin:0 0 18px;"><strong>Subject:</strong> ${subject}</p>
      <div style="padding:18px;border-radius:12px;background:#faf7f1;font-size:14px;line-height:1.7;white-space:pre-wrap;color:#333;">${message}</div>
    `,
  }),
  text: `New message from ${name} <${email}> — ${subject}\n\n${message}`,
});
