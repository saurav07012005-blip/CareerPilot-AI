import { Errors } from '../utils/AppError.js';
import { sanitizeNoSql } from '../utils/sanitize.js';

export function validate(schemas = {}) {
  return (req, res, next) => {
    try {
      if (schemas.body) {
        const sanitizedBody = sanitizeNoSql(req.body ?? {});
        const result = schemas.body.safeParse(sanitizedBody);
        if (!result.success) {
          return next(
            Errors.validation(
              'Request body validation failed',
              result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
            )
          );
        }
        req.body = result.data;
      }

      if (schemas.params) {
        const result = schemas.params.safeParse(req.params ?? {});
        if (!result.success) {
          return next(
            Errors.validation(
              'Route parameter validation failed',
              result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
            )
          );
        }
        req.params = result.data;
      }

      if (schemas.query) {
        const sanitizedQuery = sanitizeNoSql(req.query ?? {});
        const result = schemas.query.safeParse(sanitizedQuery);
        if (!result.success) {
          return next(
            Errors.validation(
              'Query parameter validation failed',
              result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
            )
          );
        }
        req.query = result.data;
      }

      return next();
    } catch (err) {
      return next(err);
    }
  };
}
