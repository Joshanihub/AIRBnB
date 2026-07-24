import sendgrid from '@sendgrid/mail';
import env from '../config/env.js';
import logger from '../utils/logger.js';

interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

let sendgridConfigured = false;

function ensureSendgridConfigured() {
  if (sendgridConfigured || !env.SENDGRID_API_KEY) return Boolean(env.SENDGRID_API_KEY);

  sendgrid.setApiKey(env.SENDGRID_API_KEY);
  sendgridConfigured = true;
  return true;
}

export async function sendEmail(message: EmailMessage): Promise<boolean> {
  if (!ensureSendgridConfigured()) {
    logger.info(`[EMAIL] SENDGRID_API_KEY not configured; skipped email to ${message.to}: ${message.subject}`);
    return false;
  }

  try {
    await sendgrid.send({
      to: message.to,
      from: env.SYSTEM_EMAIL,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });

    logger.info(`[EMAIL] Sent email to ${message.to}: ${message.subject}`);
    return true;
  } catch (error) {
    logger.error(`[EMAIL] Failed to send email to ${message.to}:`, error);
    return false;
  }
}
