const React = require('react')
const {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Heading,
  Text,
  Section,
  Row,
  Column,
  Hr,
  Img,
} = require('@react-email/components')

// Styles
const main = {
  backgroundColor: '#f6f6f6',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
}

const container = {
  backgroundColor: '#ffffff',
  margin: '40px auto',
  padding: '40px',
  maxWidth: '600px',
  borderRadius: '4px',
  border: '1px solid #e5e7eb',
}

const h1 = {
  color: '#1b1c19',
  fontSize: '24px',
  fontWeight: '600',
  lineHeight: '40px',
  margin: '0 0 20px',
}

const h2 = {
  color: '#44483d',
  fontSize: '18px',
  fontWeight: '600',
  margin: '30px 0 10px',
}

const text = {
  color: '#1b1c19',
  fontSize: '15px',
  lineHeight: '24px',
  margin: '0 0 16px',
}

const orderBox = {
  backgroundColor: '#e6ebdd',
  padding: '16px',
  borderRadius: '4px',
  margin: '20px 0',
}

const orderText = {
  color: '#072100',
  fontSize: '16px',
  margin: '0',
}

const hr = {
  borderColor: '#e5e7eb',
  margin: '16px 0',
}

const itemRow = {
  marginBottom: '16px',
}

const itemImage = {
  borderRadius: '4px',
  objectFit: 'cover',
}

const itemName = {
  fontSize: '15px',
  color: '#1b1c19',
  margin: '0 0 4px',
}

const itemMeta = {
  fontSize: '13px',
  color: '#75786b',
  margin: '0',
}

const itemPrice = {
  fontSize: '15px',
  color: '#1b1c19',
  fontWeight: '500',
  margin: '0',
}

const totalLabel = {
  fontSize: '16px',
  fontWeight: '600',
  color: '#1b1c19',
  margin: '0',
}

const totalValue = {
  fontSize: '18px',
  fontWeight: 'bold',
  color: '#1b1c19',
  margin: '0',
}

const addressText = {
  fontSize: '14px',
  color: '#44483d',
  lineHeight: '22px',
  margin: '0',
}

const footer = {
  color: '#75786b',
  fontSize: '13px',
  lineHeight: '20px',
  margin: '40px 0 0',
  textAlign: 'center',
}

function OrderConfirmed({ orderNumber, fullName, items, totalAmount, shippingAddress }) {
  const previewText = `Your Eva Bloom order #${orderNumber} is confirmed!`

  // Build item rows
  const itemRows = items && items.length > 0
    ? React.createElement(
        Section,
        null,
        ...items.map((item, index) =>
          React.createElement(
            Row,
            { key: index, style: itemRow },
            item.imageUrl
              ? React.createElement(
                  Column,
                  { style: { width: '60px' } },
                  React.createElement(Img, {
                    src: item.imageUrl,
                    width: '50',
                    height: '50',
                    alt: item.name,
                    style: itemImage,
                  })
                )
              : null,
            React.createElement(
              Column,
              null,
              React.createElement(Text, { style: itemName }, item.name),
              React.createElement(Text, { style: itemMeta }, `Qty: ${item.quantity}`)
            ),
            React.createElement(
              Column,
              { align: 'right' },
              React.createElement(Text, { style: itemPrice }, `\u20B9${item.price}`)
            )
          )
        )
      )
    : React.createElement(
        Text,
        { style: text },
        'Your items details are safely recorded in our system.'
      )

  // Build shipping address section
  const addressSection = shippingAddress
    ? React.createElement(
        Section,
        { style: { marginTop: '30px' } },
        React.createElement(Heading, { as: 'h2', style: h2 }, 'Shipping To'),
        React.createElement(
          Text,
          { style: addressText },
          shippingAddress.fullName,
          React.createElement('br'),
          shippingAddress.line1,
          React.createElement('br'),
          shippingAddress.line2 ? [shippingAddress.line2, React.createElement('br')] : null,
          `${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.pincode}`
        )
      )
    : null

  return React.createElement(
    Html,
    null,
    React.createElement(Head, null),
    React.createElement(Preview, null, previewText),
    React.createElement(
      Body,
      { style: main },
      React.createElement(
        Container,
        { style: container },
        React.createElement(Heading, { style: h1 }, 'Order Confirmed'),

        React.createElement(Text, { style: text }, `Hi ${fullName},`),
        React.createElement(
          Text,
          { style: text },
          "Thank you for shopping with EVA BLOOM. We've received your order and are getting it ready for dispatch."
        ),

        React.createElement(
          Section,
          { style: orderBox },
          React.createElement(
            Text,
            { style: orderText },
            'Order #: ',
            React.createElement('strong', null, orderNumber)
          )
        ),

        React.createElement(Heading, { as: 'h2', style: h2 }, 'Order Summary'),
        React.createElement(Hr, { style: hr }),

        itemRows,

        React.createElement(Hr, { style: hr }),
        React.createElement(
          Section,
          null,
          React.createElement(
            Row,
            null,
            React.createElement(Column, null, React.createElement(Text, { style: totalLabel }, 'Total Amount')),
            React.createElement(
              Column,
              { align: 'right' },
              React.createElement(Text, { style: totalValue }, `\u20B9${totalAmount}`)
            )
          )
        ),

        addressSection,

        React.createElement(
          Text,
          { style: footer },
          'If you have any questions, reply to this email or contact our support team.'
        )
      )
    )
  )
}

module.exports = { OrderConfirmed }
