export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'APP_ERROR', details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }
}

export const Errors = {
  badRequest: (message = 'Invalid request', details) => new AppError(message, 400, 'BAD_REQUEST', details),
  validation: (message = 'Validation failed', details) => new AppError(message, 400, 'VALIDATION_ERROR', details),
  unauthorized: (message = 'Authentication required') => new AppError(message, 401, 'UNAUTHORIZED'),
  forbidden: (message = 'You do not have permission to perform this action') => new AppError(message, 403, 'FORBIDDEN'),
  notFound: (message = 'Resource not found') => new AppError(message, 404, 'NOT_FOUND'),
  conflict: (message = 'Resource already exists') => new AppError(message, 409, 'CONFLICT'),
  tooManyRequests: (message = 'Too many requests. Please try again later.') => new AppError(message, 429, 'RATE_LIMITED'),
  serviceUnavailable: (message = 'External service unavailable', code = 'SERVICE_UNAVAILABLE') =>
    new AppError(message, 503, code)
};
