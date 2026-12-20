import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: '../../.env' });
dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  EXECUTION_PROVIDER: z.enum(['onlinecompiler', 'judge0', 'piston']).default('onlinecompiler'),
  ONLINECOMPILER_API_URL: z.string().url().default('https://api.onlinecompiler.io'),
  ONLINECOMPILER_API_KEY: z.string().optional(),
  ONLINECOMPILER_MONTHLY_QUOTA: z.coerce.number().int().min(100).max(100000).default(100000),
  ONLINECOMPILER_MAX_CONCURRENT: z.coerce.number().int().min(1).max(16).default(4),
  PISTON_API_URL: z.string().url().default('https://emkc.org/api/v2/piston/execute'),
  JUDGE0_API_URL: z.string().url().default('https://ce.judge0.com'),
  JUDGE0_API_KEY: z.string().optional(),
  JUDGE0_API_HOST: z.string().default('judge0-ce.p.rapidapi.com'),
  AI_PROVIDER: z.enum(['gemini', 'openai']).default('gemini'),
  GEMINI_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  MONGODB_URI: z.string().optional(),
  JWT_ACCESS_SECRET: z.string().default('dev-access-secret-change-in-production-32chars'),
  JWT_REFRESH_SECRET: z.string().default('dev-refresh-secret-change-in-production-32chars'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  EMAIL_PROVIDER: z.enum(['resend', 'brevo', 'smtp']).default('resend'),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM: z.string().optional(),
  BREVO_API_KEY: z.string().optional(),
  BREVO_FROM: z.string().optional(),
  OTP_HMAC_SECRET: z.string().default('dev-otp-hmac-secret-change-in-production-32c'),
  OTP_EXPIRY_MINUTES: z.coerce.number().int().min(1).max(30).default(5),
  OTP_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().min(10).max(300).default(60),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().min(3).max(10).default(5),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

export function loadEnv(): AppEnv {
  return envSchema.parse(process.env);
}
