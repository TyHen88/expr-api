const { errorResponse } = require('../utils/response');

/**
 * 404 Not Found middleware
 * Must be placed after all routes but before error handler
 */
const notFound = (req, res, next) => {
  return errorResponse(
    res,
    `Route ${req.originalUrl} not found`,
    404
  );
};

module.exports = notFound;
