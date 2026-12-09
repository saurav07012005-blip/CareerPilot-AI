export function sendSuccess(res, data, meta = undefined, statusCode = 200) {
  const payload = {
    success: true,
    data
  };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
}

export function sendError(res, { statusCode = 500, code = 'INTERNAL_ERROR', message = 'An unexpected error occurred', details = undefined, requestId = undefined }) {
  const error = {
    code,
    message
  };
  if (details !== undefined) {
    error.details = details;
  }
  return res.status(statusCode).json({
    success: false,
    error,
    requestId: requestId || res.locals.requestId || 'unknown'
  });
}
