import nodemailer from 'nodemailer';
import { env, isSmtpConfigured } from '../config/env.js';
import { logger } from '../config/logger.js';

let customTransport = null;

export function setSmtpTransportForTest(transport) {
  customTransport = transport;
}

export function getSmtpStatus() {
  return {
    configured: isSmtpConfigured() || Boolean(customTransport),
    host: isSmtpConfigured() ? env.smtpHost : null,
    from: isSmtpConfigured() ? env.emailFrom : null
  };
}

function getTransporter() {
  if (customTransport) return customTransport;
  if (!isSmtpConfigured()) return null;
  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass
    }
  });
}

/**
 * Sends an email ONLY when SMTP is configured.
 * Returns honest delivery status; never claims sent unless provider accepts.
 */
export async function sendEmail({ to, subject, text, html }) {
  const transporter = getTransporter();
  if (!transporter) {
    return {
      sent: false,
      status: 'not_configured',
      message: 'SMTP email delivery is not configured on this server.'
    };
  }

  try {
    const info = await transporter.sendMail({
      from: env.emailFrom,
      to,
      subject,
      text,
      html
    });

    if (!info || !info.messageId) {
      return {
        sent: false,
        status: 'failed',
        error: 'SMTP server did not return a delivery messageId'
      };
    }

    return {
      sent: true,
      status: 'sent',
      messageId: info.messageId
    };
  } catch (err) {
    logger.warn('SMTP email delivery failed', { toDomain: String(to).split('@')[1], error: err.message });
    return {
      sent: false,
      status: 'failed',
      error: err.message
    };
  }
}
