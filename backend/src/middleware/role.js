import { Errors } from '../utils/AppError.js';

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(Errors.unauthorized('Authentication required'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(Errors.forbidden('Insufficient permissions for this resource'));
    }
    return next();
  };
}
