const React = require('react')
const { render } = require('@react-email/render')
const resend = require('../config/resend')

// Import our new React Email templates (.jsx)
const OrderConfirmedEmail = require('./emails/OrderConfirmed.jsx').default
const OrderDispatchedEmail = require('./emails/OrderDispatched.jsx').default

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

  const html = await render(
    <OrderConfirmedEmail 
      orderNumber={orderNumber} 
      fullName={fullName || 'Customer'}
      totalAmount={totalAmount}
      items={items}
      shippingAddress={shippingAddress}
    />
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

  const html = await render(
    <OrderDispatchedEmail 
      orderNumber={orderNumber} 
      fullName={fullName || 'Customer'}
      trackingNumber={trackingNumber}
    />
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

module.exports = { 
  sendOrderConfirmedEmail, 
  sendOrderDispatchedEmail,
  sendPasswordResetEmail 
}

