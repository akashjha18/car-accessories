/**
 * Wraps an async controller function so any thrown error or rejected
 * promise is automatically passed to Express's error handler,
 * instead of needing try/catch in every single controller method.
 *
 * Usage: router.get('/', asyncHandler(controller.index));
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
