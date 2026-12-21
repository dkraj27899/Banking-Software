import dotenv from 'dotenv';
import path from 'node:path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(import.meta.dirname, '../../../.env') });

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  DATABASE_POOL_MIN: z.coerce.number().int().min(1).default(2),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).default(10),

  REDIS_URL: z.string().default('redis://localhost:6379'),

  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().default(3000),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().default(900_000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().default(100),
  LOGIN_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().default(900_000),
  LOGIN_RATE_LIMIT_MAX_ATTEMPTS: z.coerce.number().int().default(5),

  SMS_ENABLED: z.enum(['true', 'false']).default('false'),
  MSG91_AUTH_KEY: z.string().optional(),
  MSG91_SENDER_ID: z.string().optional(),
  MSG91_FLOW_DEPOSIT: z.string().optional(),
  MSG91_FLOW_WITHDRAWAL: z.string().optional(),
  MSG91_FLOW_MEMBER_REGISTERED: z.string().optional(),
  MSG91_FLOW_ACCOUNT_OPENED: z.string().optional(),
  MSG91_FLOW_ACCOUNT_CLOSED: z.string().optional(),
  MSG91_FLOW_TXN_AUTHORIZED: z.string().optional(),

  FIREBASE_PROJECT_ID: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
