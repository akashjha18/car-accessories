/**
 * Centralized error handler.
 * Any error passed to next(err), or thrown inside an asyncHandler-wrapped
 * controller, ends up here — one place to control what the client sees.
 */
function errorHandler(err, req, res, next) {
  console.error(err); // always log server-side for debugging

  const statusCode = err.statusCode || 500;

  const response = {
    success: false,
    message: err.message || 'Something went wrong. Please try again.',
  };

  // Only leak stack traces in development — never in production
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

module.exports = errorHandler;
