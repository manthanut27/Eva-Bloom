const React = require('react')

// NOTE: This is a lightweight React component (no JSX syntax used) so Node can parse it.
// Email rendering is currently done as raw HTML in `services/email.service.js`.
function OrderConfirmed({ fullName, orderNumber, totalAmount }) {
  const safeName = fullName || 'Customer'
  const safeTotal = totalAmount != null ? String(totalAmount) : ''
  return React.createElement(
    'div',
    { style: { fontFamily: 'Arial, sans-serif', lineHeight: 1.5, color: '#111827' } },
    React.createElement('h2', { style: { margin: 0, marginBottom: 12 } }, 'Hi ', safeName, ','),
    React.createElement('p', { style: { margin: 0, marginBottom: 12 } }, 'Your order has been confirmed.'),
    React.createElement('p', { style: { margin: 0, marginBottom: 12 } }, React.createElement('strong', null, 'Order Number: '), orderNumber),
    safeTotal
      ? React.createElement('p', { style: { margin: 0, marginBottom: 12 } }, React.createElement('strong', null, 'Total: '), safeTotal)
      : null,
    React.createElement('p', { style: { margin: 0 } }, 'Thank you for shopping with EVA BLOOM.')
  )
}

module.exports = { OrderConfirmed }

