const React = require('react')
const { render } = require('@react-email/render')
const resend = require('../config/resend')

// Import React Email templates (plain CJS, no JSX)
const { OrderConfirmed: OrderConfirmedEmail } = require('./emails/OrderConfirmed.js')
const { OrderDispatched: OrderDispatchedEmail } = require('./emails/OrderDispatched.js')

function buildPasswordResetHtml({ resetToken, clientUrl }) {
  const resetLink = `${clientUrl}/reset-password?token=${resetToken}`
  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111827; max-width: 600px; margin: 0 auto;">
      <h2 style="margin: 0 0 16px;">Reset Your Password</h2>
      <p style="margin: 0 0 16px;">You recently requested to reset your password for your EVA BLOOM account. Click the button below to proceed.</p>
      <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background-color: #1b1c19; color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 4px; margin-bottom: 24px;">Reset Password</a>
      <p style="margin: 0 0 8px; font-size: 14px; color: #6b7280;">If you did not request a password reset, please ignore this email.</p>
      <p style="margin: 0; font-size: 14px; color: #6b7280;">This link is valid for 1 hour.</p>
    </div>
  `
}

async function sendOrderConfirmedEmail({ toEmail, fullName, orderNumber, totalAmount, items, shippingAddress }) {
  const from = process.env.EMAIL_FROM
  if (!from) throw new Error('Missing EMAIL_FROM in env')
  if (!toEmail) throw new Error('Missing recipient email')

  // Use React.createElement instead of JSX — no babel/register needed
  const html = await render(
    React.createElement(OrderConfirmedEmail, {
      orderNumber,
      fullName: fullName || 'Customer',
      totalAmount,
      items,
      shippingAddress,
    })
  )

  return resend.emails.send({
    from,
    to: [toEmail],
    subject: `EVA BLOOM | Order Confirmed: #${orderNumber}`,
    html,
  })
}

async function sendOrderDispatchedEmail({ toEmail, fullName, orderNumber, trackingNumber }) {
  const from = process.env.EMAIL_FROM
  if (!from) throw new Error('Missing EMAIL_FROM in env')
  if (!toEmail) throw new Error('Missing recipient email')

  // Use React.createElement instead of JSX — no babel/register needed
  const html = await render(
    React.createElement(OrderDispatchedEmail, {
      orderNumber,
      fullName: fullName || 'Customer',
      trackingNumber,
    })
  )

  return resend.emails.send({
    from,
    to: [toEmail],
    subject: `EVA BLOOM | Order Dispatched: #${orderNumber}`,
    html,
  })
}

async function sendPasswordResetEmail({ toEmail, resetToken, clientUrl }) {
  const from = process.env.EMAIL_FROM
  if (!from) throw new Error('Missing EMAIL_FROM in env')
  if (!toEmail) throw new Error('Missing recipient email')

  const html = buildPasswordResetHtml({ resetToken, clientUrl })

  return resend.emails.send({
    from,
    to: [toEmail],
    subject: `EVA BLOOM | Password Reset Request`,
    html,
  })
}

async function sendAbandonedCartEmail({ toEmail, fullName, clientUrl }) {
  const from = process.env.EMAIL_FROM
  if (!from) return
  if (!toEmail) return

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111827; max-width: 600px; margin: 0 auto;">
      <h2 style="margin: 0 0 16px;">Did you forget something?</h2>
      <p style="margin: 0 0 16px;">Hi ${fullName || 'there'}, we noticed you left some beautiful pieces in your cart.</p>
      <a href="${clientUrl}/cart" style="display: inline-block; padding: 12px 24px; background-color: #1b1c19; color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 4px; margin-bottom: 24px;">Return to Checkout</a>
    </div>
  `

  return resend.emails.send({
    from,
    to: [toEmail],
    subject: `EVA BLOOM | Don't miss out on your favorite pieces`,
    html,
  })
}

async function sendLowStockEmail({ lowStockVariants }) {
  const from = process.env.EMAIL_FROM
  const toEmail = process.env.ADMIN_EMAIL
  if (!from || !toEmail) return

  if (lowStockVariants.length === 0) return

  const itemsHtml = lowStockVariants.map(v =>
    `<li>${v.product.name} (SKU: ${v.sku}, Size: ${v.size || 'N/A'}, Metal: ${v.metalColor || 'N/A'}) - <strong>${v.stockQty} left</strong></li>`
  ).join('')

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111827; max-width: 600px; margin: 0 auto;">
      <h2 style="margin: 0 0 16px;">Low Stock Alert</h2>
      <p style="margin: 0 0 16px;">The following variants are running low on stock:</p>
      <ul>
        ${itemsHtml}
      </ul>
    </div>
  `

  return resend.emails.send({
    from,
    to: [toEmail],
    subject: `EVA BLOOM | Action Required: Low Stock Alert`,
    html,
  })
}

async function sendWelcomeEmail({ toEmail, fullName }) {
  const from = process.env.EMAIL_FROM
  if (!from) return
  if (!toEmail) return

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111827; max-width: 600px; margin: 0 auto;">
      <h2 style="margin: 0 0 16px;">Welcome to EVA BLOOM!</h2>
      <p style="margin: 0 0 16px;">Hi ${fullName || 'there'}, we are thrilled to welcome you to EVA BLOOM, your home for exquisite and curated fine jewelry.</p>
      <p style="margin: 0 0 16px;">Explore our collection and find the perfect pieces that reflect your style.</p>
      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/shop" style="display: inline-block; padding: 12px 24px; background-color: #1b1c19; color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 4px; margin-bottom: 24px;">Explore Collection</a>
      <p style="margin: 0; font-size: 14px; color: #6b7280;">Warm regards,<br>The EVA BLOOM Team</p>
    </div>
  `

  return resend.emails.send({
    from,
    to: [toEmail],
    subject: `Welcome to EVA BLOOM`,
    html,
  })
}

async function sendReturnAcknowledgementEmail({ toEmail, fullName, orderNumber, reason }) {
  const from = process.env.EMAIL_FROM
  if (!from) return
  if (!toEmail) return

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111827; max-width: 600px; margin: 0 auto;">
      <h2 style="margin: 0 0 16px;">Return Request Received</h2>
      <p style="margin: 0 0 16px;">Hi ${fullName || 'Customer'},</p>
      <p style="margin: 0 0 16px;">We have received your return request for order <strong>#${orderNumber}</strong>.</p>
      <p style="margin: 0 0 16px;"><strong>Reason for return:</strong> ${reason}</p>
      <p style="margin: 0 0 16px;">Our team is reviewing your request and we will notify you of the outcome shortly.</p>
      <p style="margin: 0; font-size: 14px; color: #6b7280;">Warm regards,<br>The EVA BLOOM Team</p>
    </div>
  `

  return resend.emails.send({
    from,
    to: [toEmail],
    subject: `EVA BLOOM | Return Request Received: #${orderNumber}`,
    html,
  })
}

async function sendReturnOutcomeEmail({ toEmail, fullName, orderNumber, status, adminNote }) {
  const from = process.env.EMAIL_FROM
  if (!from) return
  if (!toEmail) return

  const isApproved = status === 'APPROVED' || status === 'REFUNDED'
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111827; max-width: 600px; margin: 0 auto;">
      <h2 style="margin: 0 0 16px;">Return Request ${isApproved ? 'Approved' : 'Rejected'}</h2>
      <p style="margin: 0 0 16px;">Hi ${fullName || 'Customer'},</p>
      <p style="margin: 0 0 16px;">Your return request for order <strong>#${orderNumber}</strong> has been <strong>${status.toLowerCase()}</strong>.</p>
      ${adminNote ? `<p style="margin: 0 0 16px;"><strong>Note from reviewer:</strong> ${adminNote}</p>` : ''}
      <p style="margin: 0 0 16px;">${isApproved ? 'If you paid via Razorpay, your refund is being processed to your original payment method.' : 'If you have any questions, please contact our support team.'}</p>
      <p style="margin: 0; font-size: 14px; color: #6b7280;">Warm regards,<br>The EVA BLOOM Team</p>
    </div>
  `

  return resend.emails.send({
    from,
    to: [toEmail],
    subject: `EVA BLOOM | Return Request ${status}: #${orderNumber}`,
    html,
  })
}

async function sendRefundConfirmationEmail({ toEmail, fullName, orderNumber, refundAmount, refundId }) {
  const from = process.env.EMAIL_FROM
  if (!from) return
  if (!toEmail) return

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111827; max-width: 600px; margin: 0 auto;">
      <h2 style="margin: 0 0 16px;">Refund Processed Successfully</h2>
      <p style="margin: 0 0 16px;">Hi ${fullName || 'Customer'},</p>
      <p style="margin: 0 0 16px;">We have processed a refund of <strong>₹${Number(refundAmount).toLocaleString('en-IN')}</strong> for order <strong>#${orderNumber}</strong>.</p>
      <p style="margin: 0 0 16px;"><strong>Refund ID:</strong> ${refundId}</p>
      <p style="margin: 0 0 16px;">The funds should appear in your original payment method account within 5–7 working days.</p>
      <p style="margin: 0; font-size: 14px; color: #6b7280;">Warm regards,<br>The EVA BLOOM Team</p>
    </div>
  `

  return resend.emails.send({
    from,
    to: [toEmail],
    subject: `EVA BLOOM | Refund Confirmation: #${orderNumber}`,
    html,
  })
}

module.exports = { 
  sendOrderConfirmedEmail, 
  sendOrderDispatchedEmail,
  sendPasswordResetEmail,
  sendAbandonedCartEmail,
  sendLowStockEmail,
  sendWelcomeEmail,
  sendReturnAcknowledgementEmail,
  sendReturnOutcomeEmail,
  sendRefundConfirmationEmail
}
