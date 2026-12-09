import { env } from './env.js';

const REDACT_KEYS = new Set([
  'password',
  'passwordHash',
  'token',
  'resetToken',
  'refreshToken',
  'authorization',
  'cookie',
  'extractedText',
  'apiKey',
  'smtpPass',
  'jwtSecret'
]);

function redactObject(obj, depth = 0) {
  if (!obj || typeof obj !== 'object' || depth > 4) return obj;
  if (Array.isArray(obj)) return obj.slice(0, 20).map((item) => redactObject(item, depth + 1));
  const out = {};
  for (const [key, value] of Object.entries(obj)) {
    if (REDACT_KEYS.has(key)) {
      out[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      out[key] = redactObject(value, depth + 1);
    } else {
      out[key] = value;
    }
  }
  return out;
}

function writeLog(level, message, meta = {}) {
  if (env.nodeEnv === 'test' && level === 'debug') return;
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...redactObject(meta)
  };
  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (message, meta) => writeLog('info', message, meta),
  warn: (message, meta) => writeLog('warn', message, meta),
  error: (message, meta) => writeLog('error', message, meta),
  debug: (message, meta) => writeLog('debug', message, meta)
};
