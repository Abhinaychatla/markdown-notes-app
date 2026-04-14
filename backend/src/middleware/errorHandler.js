export function notFoundHandler(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  if (statusCode >= 500 && !isProduction) {
    console.error(err);
  }

  res.status(statusCode).json({
    error: statusCode >= 500 && isProduction ? 'Internal server error' : err.message
  });
}
