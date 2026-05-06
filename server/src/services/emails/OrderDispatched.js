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
  Button,
  Hr,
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

const text = {
  color: '#1b1c19',
  fontSize: '15px',
  lineHeight: '24px',
  margin: '0 0 16px',
}

const trackingBox = {
  backgroundColor: '#e6ebdd',
  padding: '16px',
  borderRadius: '4px',
  margin: '24px 0',
  textAlign: 'center',
}

const trackingLabel = {
  color: '#44483d',
  fontSize: '14px',
  margin: '0 0 4px',
}

const trackingNumberText = {
  color: '#072100',
  fontSize: '22px',
  fontWeight: 'bold',
  letterSpacing: '1px',
  margin: '0',
}

const buttonContainer = {
  textAlign: 'center',
  margin: '32px 0',
}

const button = {
  backgroundColor: '#1b1c19',
  color: '#ffffff',
  fontSize: '15px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center',
  padding: '12px 24px',
  borderRadius: '4px',
  display: 'inline-block',
}

const hr = {
  borderColor: '#e5e7eb',
  margin: '32px 0',
}

const footer = {
  color: '#75786b',
  fontSize: '13px',
  lineHeight: '20px',
  margin: '40px 0 0',
}

function OrderDispatched({ orderNumber, fullName, trackingNumber }) {
  const previewText = `Great news! Your Eva Bloom order #${orderNumber} has been dispatched.`

  const trackingSection = trackingNumber
    ? React.createElement(
        Section,
        { style: trackingBox },
        React.createElement(Text, { style: trackingLabel }, 'Carrier Tracking Number:'),
        React.createElement(Text, { style: trackingNumberText }, trackingNumber)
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
        React.createElement(Heading, { style: h1 }, 'Order Dispatched'),

        React.createElement(Text, { style: text }, `Hi ${fullName},`),
        React.createElement(
          Text,
          { style: text },
          'Good news! Your order ',
          React.createElement('strong', null, `#${orderNumber}`),
          ' has been dispatched and is on its way to you.'
        ),

        trackingSection,

        React.createElement(
          Section,
          { style: buttonContainer },
          React.createElement(
            Button,
            { href: 'https://evabloom.com/account/orders', style: button },
            'Track / View Order Status'
          )
        ),

        React.createElement(Hr, { style: hr }),

        React.createElement(
          Text,
          { style: text },
          "It might take up to 24 hours for tracking to update on the carrier's website. If you have any questions or concerns, simply reply to this email!"
        ),

        React.createElement(
          Text,
          { style: footer },
          'With love,',
          React.createElement('br'),
          'The EVA BLOOM Team'
        )
      )
    )
  )
}

module.exports = { OrderDispatched }
