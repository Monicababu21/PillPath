export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err.name === 'ValidationError') {
    const errors = {};
    for (const [field, detail] of Object.entries(err.errors || {})) {
      errors[field] = detail.message;
    }
    return res.status(400).json({
      message: 'Validation failed. Please check your input.',
      errors,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      message: 'Invalid resource identifier format.',
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      message: `An account with this ${field} already exists.`,
      errors: { [field]: `This ${field} is already registered.` },
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Malformed JSON request body.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500
      ? 'An unexpected server error occurred. Please try again.'
      : err.message;

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[PillPath Error]', err);
  }

  return res.status(statusCode).json({ message });
}
