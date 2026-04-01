import React from 'react';
import { Html, Head, Preview, Body, Container, Heading, Text, Section, Row, Column, Hr, Img } from '@react-email/components';

const OrderConfirmedEmail = ({ orderNumber, fullName, items, totalAmount, shippingAddress }) => {
  const previewText = `Your Eva Bloom order #${orderNumber} is confirmed!`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Order Confirmed</Heading>
          
          <Text style={text}>Hi {fullName},</Text>
          <Text style={text}>
            Thank you for shopping with EVA BLOOM. We've received your order and are getting it ready for dispatch.
          </Text>

          <Section style={orderBox}>
            <Text style={orderText}>Order #: <strong>{orderNumber}</strong></Text>
          </Section>

          <Heading as="h2" style={h2}>Order Summary</Heading>
          <Hr style={hr} />

          {items && items.length > 0 ? (
            <Section>
              {items.map((item, index) => (
                <Row key={index} style={itemRow}>
                  {item.imageUrl && (
                    <Column style={{ width: '60px' }}>
                      <Img src={item.imageUrl} width="50" height="50" alt={item.name} style={itemImage} />
                    </Column>
                  )}
                  <Column>
                    <Text style={itemName}>{item.name}</Text>
                    <Text style={itemMeta}>Qty: {item.quantity}</Text>
                  </Column>
                  <Column align="right">
                    <Text style={itemPrice}>₹{item.price}</Text>
                  </Column>
                </Row>
              ))}
            </Section>
          ) : (
            <Text style={text}>Your items details are safely recorded in our system.</Text>
          )}

          <Hr style={hr} />
          <Section>
            <Row>
              <Column>
                <Text style={totalLabel}>Total Amount</Text>
              </Column>
              <Column align="right">
                <Text style={totalValue}>₹{totalAmount}</Text>
              </Column>
            </Row>
          </Section>

          {shippingAddress && (
             <Section style={{ marginTop: '30px' }}>
                <Heading as="h2" style={h2}>Shipping To</Heading>
                <Text style={addressText}>
                  {shippingAddress.fullName}<br />
                  {shippingAddress.line1}<br />
                  {shippingAddress.line2 ? <>{shippingAddress.line2}<br /></> : ''}
                  {shippingAddress.city}, {shippingAddress.state} {shippingAddress.pincode}
                </Text>
             </Section>
          )}

          <Text style={footer}>
            If you have any questions, reply to this email or contact our support team.
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

// Styles
const main = {
  backgroundColor: '#f6f6f6',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '40px auto',
  padding: '40px',
  maxWidth: '600px',
  borderRadius: '4px',
  border: '1px solid #e5e7eb',
};

const h1 = {
  color: '#1b1c19', // eva-primary
  fontSize: '24px',
  fontWeight: '600',
  lineHeight: '40px',
  margin: '0 0 20px',
};

const h2 = {
  color: '#44483d', // eva-on-surface-variant
  fontSize: '18px',
  fontWeight: '600',
  margin: '30px 0 10px',
};

const text = {
  color: '#1b1c19',
  fontSize: '15px',
  lineHeight: '24px',
  margin: '0 0 16px',
};

const orderBox = {
  backgroundColor: '#e6ebdd', // eva-primary-container
  padding: '16px',
  borderRadius: '4px',
  margin: '20px 0',
};

const orderText = {
  color: '#072100', // eva-on-primary-container
  fontSize: '16px',
  margin: '0',
};

const hr = {
  borderColor: '#e5e7eb',
  margin: '16px 0',
};

const itemRow = {
  marginBottom: '16px',
};

const itemImage = {
  borderRadius: '4px',
  objectFit: 'cover',
};

const itemName = {
  fontSize: '15px',
  color: '#1b1c19',
  margin: '0 0 4px',
};

const itemMeta = {
  fontSize: '13px',
  color: '#75786b', // eva-outline
  margin: '0',
};

const itemPrice = {
  fontSize: '15px',
  color: '#1b1c19',
  fontWeight: '500',
  margin: '0',
};

const totalLabel = {
  fontSize: '16px',
  fontWeight: '600',
  color: '#1b1c19',
  margin: '0',
};

const totalValue = {
  fontSize: '18px',
  fontWeight: 'bold',
  color: '#1b1c19',
  margin: '0',
};

const addressText = {
  fontSize: '14px',
  color: '#44483d',
  lineHeight: '22px',
  margin: '0',
};

const footer = {
  color: '#75786b',
  fontSize: '13px',
  lineHeight: '20px',
  margin: '40px 0 0',
  textAlign: 'center',
};

export default OrderConfirmedEmail;
