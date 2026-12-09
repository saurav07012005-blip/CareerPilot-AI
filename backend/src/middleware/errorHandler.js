import multer from 'multer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    code: 'ROUTE_NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
    requestId: req.requestId
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, {
        statusCode: 400,
        code: 'FILE_TOO_LARGE',
        message: `Uploaded file exceeds maximum allowed size of ${env.maxUploadMb} MB`,
        requestId: req.requestId
      });
    }
    return sendError(res, {
      statusCode: 400,
      code: 'UPLOAD_ERROR',
      message: err.message,
      requestId: req.requestId
    });
  }

  if (err.name === 'CastError') {
    return sendError(res, {
      statusCode: 400,
      code: 'INVALID_ID',
      message: `Invalid identifier format for ${err.path || 'resource'}`,
      requestId: req.requestId
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return sendError(res, {
      statusCode: 409,
      code: 'DUPLICATE_RESOURCE',
      message: `A record with this ${field} already exists`,
      requestId: req.requestId
    });
  }

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) => ({
      path: e.path,
      message: e.message
    }));
    return sendError(res, {
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      message: 'Database validation failed',
      details,
      requestId: req.requestId
    });
  }

  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const isServerErr = statusCode >= 500;

  if (isServerErr) {
    logger.error('Unhandled request error', {
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl,
      code,
      message: err.message
    });
  }

  return sendError(res, {
    statusCode,
    code,
    message: isServerErr && env.nodeEnv === 'production' ? 'Internal server error' : err.message,
    details: err.details,
    requestId: req.requestId
  });
}
