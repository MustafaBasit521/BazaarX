import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const isSmtpConfigured = Boolean(env.smtpHost && env.smtpUser && env.smtpPass);

const getTransporter = () => {
  if (!isSmtpConfigured) return null;

  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass
    }
  });
};

const transporter = getTransporter();

export const sendEmail = async ({ to, subject, text, html }) => {
  if (!env.mailEnabled || !to) return;

  if (!transporter) {
    console.log('[email:preview]', { to, subject, text });
    return;
  }

  try {
    await transporter.sendMail({
      from: env.mailFrom,
      to,
      subject,
      text,
      html
    });
  } catch (error) {
    console.error('Email delivery failed:', error.message);
  }
};

const money = (value) => `$${Number(value || 0).toFixed(2)}`;
const orderId = (order) => order._id.toString().slice(-8).toUpperCase();

const orderLines = (items = []) =>
  items.map((item) => `- ${item.name} x ${item.quantity}: ${money(item.lineTotal)}`).join('\n');

const orderHtml = (title, intro, order) => `
  <div style="font-family:Arial,sans-serif;color:#0b1c3a;line-height:1.5">
    <h2>${title}</h2>
    <p>${intro}</p>
    <p><strong>Order:</strong> #${orderId(order)}</p>
    <p><strong>Total:</strong> ${money(order.totalAmount)}</p>
    <ul>
      ${(order.items || []).map((item) => `<li>${item.name} x ${item.quantity}: <strong>${money(item.lineTotal)}</strong></li>`).join('')}
    </ul>
    <p style="color:#5c7093">BazaarX</p>
  </div>
`;

export const sendWelcomeEmail = (user) =>
  sendEmail({
    to: user.email,
    subject: 'Welcome to BazaarX',
    text: `Hi ${user.name}, your BazaarX ${user.role} account has been created successfully.`,
    html: `<p>Hi <strong>${user.name}</strong>, your BazaarX ${user.role} account has been created successfully.</p>`
  });

export const sendCustomerOrderPlacedEmail = (customer, order) =>
  sendEmail({
    to: customer.email,
    subject: `BazaarX order #${orderId(order)} placed`,
    text: `Hi ${customer.name}, your order #${orderId(order)} has been placed. Please wait for seller confirmation.\n\n${orderLines(order.items)}\n\nTotal: ${money(order.totalAmount)}`,
    html: orderHtml('Order placed', `Hi ${customer.name}, your order has been placed. Please wait for seller confirmation.`, order)
  });

export const sendSellerOrderReceivedEmail = (seller, order) =>
  sendEmail({
    to: seller.email,
    subject: `New BazaarX order #${orderId(order)}`,
    text: `Hi ${seller.name}, you received a new order #${orderId(order)}.\n\n${orderLines(order.items)}\n\nTotal: ${money(order.totalAmount)}`,
    html: orderHtml('New order received', `Hi ${seller.name}, you received a new order.`, order)
  });

export const sendCustomerOrderConfirmedEmail = (customer, order) =>
  sendEmail({
    to: customer.email,
    subject: `BazaarX order #${orderId(order)} confirmed`,
    text: `Hi ${customer.name}, your order #${orderId(order)} has been confirmed by the seller.`,
    html: orderHtml('Order confirmed', `Hi ${customer.name}, your order has been confirmed by the seller.`, order)
  });
