import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Errors } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export function extractAccessToken(req) {
  if (req.cookies && req.cookies.cp_access_token) {
    return req.cookies.cp_access_token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export const authenticate = asyncHandler(async (req, res, next) => {
  const token = extractAccessToken(req);
  if (!token) {
    throw Errors.unauthorized('Authentication token is required');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw Errors.unauthorized('Session expired. Please refresh or sign in again.');
    }
    throw Errors.unauthorized('Invalid authentication token');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw Errors.unauthorized('Account no longer exists');
  }
  if (!user.isActive) {
    throw Errors.forbidden('Your account has been deactivated. Contact an administrator.');
  }

  req.user = user;
  next();
});

export const optionalAuthenticate = asyncHandler(async (req, res, next) => {
  const token = extractAccessToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
});
