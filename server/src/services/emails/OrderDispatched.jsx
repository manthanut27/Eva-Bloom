import React from 'react';
import { Html, Head, Preview, Body, Container, Heading, Text, Section, Button, Hr } from '@react-email/components';

const OrderDispatchedEmail = ({ orderNumber, fullName, trackingNumber }) => {
  const previewText = `Great news! Your Eva Bloom order #${orderNumber} has been dispatched.`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Order Dispatched</Heading>
          
          <Text style={text}>Hi {fullName},</Text>
          <Text style={text}>
            Good news! Your order <strong>#{orderNumber}</strong> has been dispatched and is on its way to you.
          </Text>

          {trackingNumber && (
            <Section style={trackingBox}>
              <Text style={trackingLabel}>Carrier Tracking Number:</Text>
              <Text style={trackingNumberText}>{trackingNumber}</Text>
            </Section>
          )}

          <Section style={buttonContainer}>
             <Button href="https://evabloom.com/account/orders" style={button}>
               Track / View Order Status
             </Button>
          </Section>

          <Hr style={hr} />

          <Text style={text}>
            It might take up to 24 hours for tracking to update on the carrier's website. If you have any questions or concerns, simply reply to this email!
          </Text>

          <Text style={footer}>
            With love,<br />
            The EVA BLOOM Team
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

const text = {
  color: '#1b1c19',
  fontSize: '15px',
  lineHeight: '24px',
  margin: '0 0 16px',
};

const trackingBox = {
  backgroundColor: '#e6ebdd', // eva-primary-container
  padding: '16px',
  borderRadius: '4px',
  margin: '24px 0',
  textAlign: 'center',
};

const trackingLabel = {
  color: '#44483d',
  fontSize: '14px',
  margin: '0 0 4px',
};

const trackingNumberText = {
  color: '#072100', // eva-on-primary-container
  fontSize: '22px',
  fontWeight: 'bold',
  letterSpacing: '1px',
  margin: '0',
};

const buttonContainer = {
  textAlign: 'center',
  margin: '32px 0',
};

const button = {
  backgroundColor: '#1b1c19', // eva-primary
  color: '#ffffff',
  fontSize: '15px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center',
  padding: '12px 24px',
  borderRadius: '4px',
  display: 'inline-block',
};

const hr = {
  borderColor: '#e5e7eb',
  margin: '32px 0',
};

const footer = {
  color: '#75786b',
  fontSize: '13px',
  lineHeight: '20px',
  margin: '40px 0 0',
};

export default OrderDispatchedEmail;
