/**
 * Throw `new ApiError(404, 'Product not found')` anywhere in a controller —
 * asyncHandler forwards it to errorHandler, which uses .statusCode automatically.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = ApiError;
