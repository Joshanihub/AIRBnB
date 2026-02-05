import logger from '../utils/logger.js';

class CommunicationService {
  private mode: string = process.env.NODE_ENV === 'production' ? 'production' : 'mock';

  public async sendSMS(phone: string, message: string): Promise<void> {
    if (this.mode === 'mock') {
      logger.info(`[MOCK SMS] To ${phone}: ${message}`);
      return;
    }

    // Africa's Talking Implementation
    try {
      logger.info(`[SMS] Sending message to ${phone}`);
      const credentials = { apiKey: process.env.AT_API_KEY, username: process.env.AT_USERNAME };
      const AfricasTalking = require('africastalking')(credentials);
      await AfricasTalking.SMS.send({ to: [phone], message });
    } catch (error: any) {
      logger.error(`SMS Error: ${error.message}`);
    }
  }

  public async sendEmail(email: string, subject: string, body: string): Promise<void> {
    if (this.mode === 'mock') {
      logger.info(`[MOCK EMAIL] To ${email}: [${subject}] ${body.substring(0, 50)}...`);
      return;
    }

    // SendGrid Implementation
    try {
      logger.info(`[EMAIL] Sending "${subject}" to ${email}`);
      const sgMail = require('@sendgrid/mail');
      sgMail.setApiKey(process.env.SENDGRID_API_KEY);
      await sgMail.send({ to: email, from: process.env.SYSTEM_EMAIL, subject, html: body });
    } catch (error: any) {
      logger.error(`Email Error: ${error.message}`);
    }
  }
}

export default new CommunicationService();
