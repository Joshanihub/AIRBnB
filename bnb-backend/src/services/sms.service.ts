import env from '../config/env.js';
import logger from '../utils/logger.js';

interface SmsMessage {
  to: string;
  message: string;
}

interface AfricasTalkingSmsClient {
  SMS: {
    send(input: { to: string[]; message: string }): Promise<unknown>;
  };
}

let smsClient: AfricasTalkingSmsClient | null = null;

async function getSmsClient() {
  if (!env.AT_API_KEY || !env.AT_USERNAME) return null;
  if (smsClient) return smsClient;

  const africasTalking = (await import('africastalking')).default as (options: {
    apiKey: string;
    username: string;
  }) => AfricasTalkingSmsClient;

  smsClient = africasTalking({
    apiKey: env.AT_API_KEY,
    username: env.AT_USERNAME,
  });

  return smsClient;
}

export async function sendSms(input: SmsMessage): Promise<boolean> {
  const client = await getSmsClient();

  if (!client) {
    logger.info(`[SMS] Africa's Talking credentials not configured; skipped SMS to ${input.to}`);
    return false;
  }

  try {
    await client.SMS.send({
      to: [input.to],
      message: input.message,
    });

    logger.info(`[SMS] Sent SMS to ${input.to}`);
    return true;
  } catch (error) {
    logger.error(`[SMS] Failed to send SMS to ${input.to}:`, error);
    return false;
  }
}
