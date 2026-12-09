import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const buildHandler = (message) => (req, res) => {
  res.status(429).json({
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message
    },
    requestId: req.requestId || 'unknown'
  });
};

const isTest = env.nodeEnv === 'test';

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 5000 : 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: buildHandler('Too many requests from this IP. Please try again shortly.')
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 1000 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: buildHandler('Too many authentication attempts. Please try again in 15 minutes.')
});

export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isTest ? 1000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: buildHandler('AI request rate limit reached. Please wait a moment before trying again.')
});
