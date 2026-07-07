import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: '.env' });
dotenv.config({ path: '.env.local', override: true });

process.env.DIRECT_URL ||= process.env.DATABASE_URL;

const firstDefined = (...values: Array<string | undefined>) =>
  values.find((value) => Boolean(value && value.trim()))?.trim();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.string().regex(/^\d+$/),
  DATABASE_URL: z.string().min(1),
  DIRECT_URL: z.string().min(1),
  SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  FRONTEND_URL: z.string().url(),
  BACKEND_URL: z.string().url(),
  APP_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  REFRESH_SECRET: z.string().min(32),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  SYSTEM_EMAIL: z.string().email(),
  AT_API_KEY: z.string().min(1).optional(),
  AT_USERNAME: z.string().min(1).optional(),
  SENDGRID_API_KEY: z.string().min(1).optional(),
  EXTERNAL_PROVIDER_MODE: z.enum(['mock', 'sandbox', 'production']),
  STORAGE_MODE: z.enum(['local', 's3']),
  DISABLE_REDIS: z.enum(['true', 'false']),
  REDIS_URL: z.string().min(1).optional(),
  MPESA_CONSUMER_KEY: z.string().min(1).optional(),
  MPESA_CONSUMER_SECRET: z.string().min(1).optional(),
  MPESA_SHORTCODE: z.string().min(1).optional(),
  MPESA_PASSKEY: z.string().min(1).optional()
});

const env = envSchema.safeParse(process.env);

if (!env.success) {
  const formatted = env.error.errors.map(err => `${err.path.join('.')} - ${err.message}`).join(', ');
  throw new Error(`Environment validation failed: ${formatted}`);
}

if (env.data.DISABLE_REDIS === 'false' && !env.data.REDIS_URL) {
  throw new Error('Environment validation failed: REDIS_URL is required when DISABLE_REDIS=false');
}

const supabaseUrl = firstDefined(env.data.SUPABASE_URL, env.data.NEXT_PUBLIC_SUPABASE_URL);
const supabaseServiceRoleKey = firstDefined(env.data.SUPABASE_SERVICE_ROLE_KEY);

if (!supabaseUrl) {
  throw new Error(
    'Environment validation failed: SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL is required',
  );
}

if (!supabaseServiceRoleKey) {
  throw new Error(
    'Environment validation failed: SUPABASE_SERVICE_ROLE_KEY is required',
  );
}

env.data.SUPABASE_URL = supabaseUrl;
env.data.SUPABASE_SERVICE_ROLE_KEY = supabaseServiceRoleKey;

if (env.data.EXTERNAL_PROVIDER_MODE !== 'mock') {
  const missing = [
    'MPESA_CONSUMER_KEY',
    'MPESA_CONSUMER_SECRET',
    'MPESA_SHORTCODE',
    'MPESA_PASSKEY'
  ].filter(key => !(env.data as Record<string, string | undefined>)[key]);

  if (missing.length) {
    throw new Error(`Environment validation failed: Missing M-Pesa credentials: ${missing.join(', ')}`);
  }
}

export default env.data;
