import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({ path: path.resolve(__dirname, '../../', envFile) });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const toInt = (val, fallback) => {
  const n = Number.parseInt(val, 10);
  return Number.isFinite(n) ? n : fallback;
};

const toBool = (val, fallback = false) => {
  if (val === undefined || val === null || val === '') return fallback;
  return String(val).toLowerCase() === 'true';
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: toInt(process.env.PORT, 5000),
  clientOrigins: (process.env.CLIENT_ORIGIN || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173'))
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  mongodbUri:
    process.env.MONGODB_URI || (process.env.NODE_ENV === 'production' ? '' : 'mongodb://127.0.0.1:27017/careerpilot_dev'),
  useInMemoryDbFallback: toBool(process.env.USE_IN_MEMORY_DB_FALLBACK, false),
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : 'dev-only-insecure-jwt-secret-change-in-prod-32chars'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : 'dev-only-insecure-refresh-secret-change-in-prod'),
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  cookieSecure: toBool(process.env.COOKIE_SECURE, process.env.NODE_ENV === 'production'),
  get uploadDir() {
    return path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || './uploads');
  },
  maxUploadMb: toInt(process.env.MAX_UPLOAD_MB, 5),
  resumeRetentionDays: toInt(process.env.RESUME_RETENTION_DAYS, 180),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
  aiTimeoutMs: toInt(process.env.AI_TIMEOUT_MS, 20000),
  aiMaxRetries: toInt(process.env.AI_MAX_RETRIES, 2),
  judge0ApiUrl: process.env.JUDGE0_API_URL || '',
  judge0ApiKey: process.env.JUDGE0_API_KEY || '',
  judge0Host: process.env.JUDGE0_HOST || '',
  jobApiProvider: process.env.JOB_API_PROVIDER || '',
  jobApiUrl: process.env.JOB_API_URL || '',
  jobApiKey: process.env.JOB_API_KEY || '',
  jobApiAppId: process.env.JOB_API_APP_ID || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: toInt(process.env.SMTP_PORT, 587),
  smtpSecure: toBool(process.env.SMTP_SECURE, false),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  emailFrom: process.env.EMAIL_FROM || 'noreply@careerpilot.local',
  adminSeedEmail: process.env.ADMIN_SEED_EMAIL || 'admin@careerpilot.local',
  adminSeedPassword: process.env.ADMIN_SEED_PASSWORD || 'ChangeMeAdmin123!'
};

export function isSmtpConfigured() {
  return Boolean(env.smtpHost && env.smtpUser && env.smtpPass);
}

export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey && env.geminiApiKey.trim().length > 0);
}

export function isJudge0Configured() {
  return Boolean(env.judge0ApiUrl && env.judge0ApiUrl.trim().length > 0);
}

export function isJobApiConfigured() {
  return Boolean(env.jobApiProvider && env.jobApiUrl);
}

/**
 * Validates required production environment configuration before booting server.
 * Prevents insecure fallback defaults or accidental localhost MongoDB connections in production.
 */
export function validateProductionEnv(log = console) {
  if (env.nodeEnv !== 'production') return;

  const missing = [];
  if (!env.mongodbUri) {
    missing.push('MONGODB_URI (must be your MongoDB Atlas SRV connection string)');
  } else if (/localhost|127\.0\.0\.1/i.test(env.mongodbUri)) {
    throw new Error(
      'Invalid MONGODB_URI for production: localhost / 127.0.0.1 cannot be used in production. Configure your MongoDB Atlas connection string.'
    );
  }

  if (!env.jwtSecret || env.jwtSecret.startsWith('dev-only-insecure') || env.jwtSecret.length < 16) {
    missing.push('JWT_SECRET (min 16 characters)');
  }
  if (!env.jwtRefreshSecret || env.jwtRefreshSecret.startsWith('dev-only-insecure') || env.jwtRefreshSecret.length < 16) {
    missing.push('JWT_REFRESH_SECRET (min 16 characters)');
  }

  if (missing.length > 0) {
    throw new Error(`Missing or insecure required production environment variables: ${missing.join(', ')}`);
  }

  if (env.clientOrigins.length === 0 || env.clientOrigins.some((o) => /localhost|127\.0\.0\.1/i.test(o))) {
    log.warn('CLIENT_ORIGIN is unset or still references localhost; set CLIENT_ORIGIN to your deployed Vercel frontend URL.');
  }
}
