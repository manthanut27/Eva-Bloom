const resend = require('../config/resend')

function buildOrderConfirmedHtml({ fullName, orderNumber, totalAmount }) {
  const safeName = fullName || 'Customer'
  const safeOrder = orderNumber
  const safeTotal = totalAmount != null ? String(totalAmount) : ''

  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111827;">
      <h2 style="margin: 0 0 12px;">Hi ${safeName},</h2>
      <p style="margin: 0 0 12px;">Your order has been confirmed.</p>
      <p style="margin: 0 0 12px;"><strong>Order Number:</strong> ${safeOrder}</p>
      ${safeTotal ? `<p style="margin: 0 0 12px;"><strong>Total:</strong> ${safeTotal}</p>` : ''}
      <p style="margin: 0;">Thank you for shopping with EVA BLOOM.</p>
    </div>
  `
}

async function sendOrderConfirmedEmail({ toEmail, fullName, orderNumber, totalAmount }) {
  const from = process.env.EMAIL_FROM
  if (!from) throw new Error('Missing EMAIL_FROM in env')
  if (!toEmail) throw new Error('Missing recipient email')

  const html = buildOrderConfirmedHtml({ fullName, orderNumber, totalAmount })

  return resend.emails.send({
    from,
    to: [toEmail],
    subject: `EVA BLOOM | Order Confirmed: ${orderNumber}`,
    html,
  })
}

module.exports = { sendOrderConfirmedEmail }

