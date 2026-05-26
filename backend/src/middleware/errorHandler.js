/**
 * Error Handler Middleware
 * Centralized error handling for the application
 * 
 * @module middleware/errorHandler
 * @author VisionCare Pro Team
 */

import config from '../config/environment.js';
import logger from '../utils/logger.js';
import { errorResponse } from '../utils/response.js';
import { AppError } from '../utils/errors.js';
import { HTTP_STATUS, ERROR_CODES } from '../utils/constants.js';

/**
 * Not Found Handler
 * Handles requests to non-existent routes
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const notFoundHandler = (req, res, next) => {
  const error = new AppError(
    `Route ${req.method} ${req.originalUrl} not found`,
    HTTP_STATUS.NOT_FOUND,
    ERROR_CODES.NOT_FOUND
  );
  
  next(error);
};

/**
 * Global Error Handler
 * Handles all errors passed to next()
 * 
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const errorHandler = (err, req, res, next) => {
  // Log error
  logError(err, req);

  // Don't send response if headers already sent
  if (res.headersSent) {
    return next(err);
  }

  // Handle specific error types
  const errorDetails = handleError(err);

  // Send error response
  res.status(errorDetails.statusCode).json(
    errorResponse(
      errorDetails.message,
      errorDetails.errorCode,
      config.isDevelopment() ? errorDetails.details : undefined,
      config.isDevelopment() ? errorDetails.stack : undefined
    )
  );
};

/**
 * Log error with appropriate level
 * 
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 */
function logError(err, req) {
  const errorInfo = {
    message: err.message,
    statusCode: err.statusCode || 500,
    errorCode: err.errorCode,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userId: req.user?.id,
    body: req.body,
    query: req.query,
    params: req.params,
  };

  // Log based on severity
  if (err.statusCode >= 500) {
    logger.error('Server Error:', errorInfo);
  } else if (err.statusCode >= 400) {
    logger.warn('Client Error:', errorInfo);
  } else {
    logger.info('Error:', errorInfo);
  }
}

/**
 * Handle different error types and return standardized error details
 * 
 * @param {Error} err - Error object
 * @returns {Object} Standardized error details
 */
function handleError(err) {
  // AppError (our custom errors)
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      errorCode: err.errorCode,
      message: err.message,
      details: err.details,
      stack: err.stack,
    };
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    return {
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      errorCode: ERROR_CODES.INVALID_TOKEN,
      message: 'Invalid token',
      details: { originalError: err.message },
      stack: err.stack,
    };
  }

  if (err.name === 'TokenExpiredError') {
    return {
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      errorCode: ERROR_CODES.TOKEN_EXPIRED,
      message: 'Token has expired',
      details: { expiredAt: err.expiredAt },
      stack: err.stack,
    };
  }

  // Validation Errors (Joi)
  if (err.name === 'ValidationError' && err.isJoi) {
    return {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      errorCode: ERROR_CODES.VALIDATION_ERROR,
      message: 'Validation failed',
      details: err.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      })),
      stack: err.stack,
    };
  }

  // Database Errors
  if (err.code === '23505') {
    // PostgreSQL unique violation
    return {
      statusCode: HTTP_STATUS.CONFLICT,
      errorCode: ERROR_CODES.DUPLICATE_ENTRY,
      message: 'Resource already exists',
      details: { constraint: err.constraint },
      stack: err.stack,
    };
  }

  if (err.code === '23503') {
    // PostgreSQL foreign key violation
    return {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      errorCode: ERROR_CODES.INVALID_INPUT,
      message: 'Referenced resource does not exist',
      details: { constraint: err.constraint },
      stack: err.stack,
    };
  }

  if (err.code === '23502') {
    // PostgreSQL not null violation
    return {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      errorCode: ERROR_CODES.VALIDATION_ERROR,
      message: 'Required field is missing',
      details: { column: err.column },
      stack: err.stack,
    };
  }

  // Multer Errors (File Upload)
  if (err.name === 'MulterError') {
    let message = 'File upload error';
    let errorCode = ERROR_CODES.UPLOAD_FAILED;

    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'File size exceeds limit';
      errorCode = ERROR_CODES.FILE_TOO_LARGE;
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Too many files';
      errorCode = ERROR_CODES.TOO_MANY_FILES;
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Unexpected file field';
    }

    return {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      errorCode,
      message,
      details: { field: err.field },
      stack: err.stack,
    };
  }

  // Stripe Errors
  if (err.type && err.type.startsWith('Stripe')) {
    return {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      errorCode: ERROR_CODES.PAYMENT_FAILED,
      message: err.message || 'Payment processing failed',
      details: {
        type: err.type,
        code: err.code,
        param: err.param,
      },
      stack: err.stack,
    };
  }

  // Rate Limit Errors
  if (err.name === 'RateLimitError') {
    return {
      statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
      errorCode: ERROR_CODES.RATE_LIMIT_EXCEEDED,
      message: 'Too many requests, please try again later',
      details: {
        retryAfter: err.retryAfter,
      },
      stack: err.stack,
    };
  }

  // Syntax Errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      errorCode: ERROR_CODES.INVALID_INPUT,
      message: 'Invalid JSON in request body',
      details: { originalError: err.message },
      stack: err.stack,
    };
  }

  // Default Error (500)
  return {
    statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    errorCode: ERROR_CODES.INTERNAL_ERROR,
    message: config.isDevelopment() ? err.message : 'Internal server error',
    details: config.isDevelopment() ? { originalError: err.message } : undefined,
    stack: err.stack,
  };
}

/**
 * Async Handler Wrapper
 * Wraps async route handlers to catch errors and pass to error handler
 * 
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Wrapped function
 * 
 * @example
 * router.get('/users', asyncHandler(async (req, res) => {
 *   const users = await userService.getAll();
 *   res.json(users);
 * }));
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Handle Promise Rejections
 * Log unhandled promise rejections
 */
export const handleUnhandledRejection = () => {
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Promise Rejection:', {
      reason,
      promise,
    });

    // In production, you might want to exit process
    if (config.isProduction()) {
      // Give time to log then exit
      setTimeout(() => {
        process.exit(1);
      }, 1000);
    }
  });
};

/**
 * Handle Uncaught Exceptions
 * Log uncaught exceptions
 */
export const handleUncaughtException = () => {
  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', {
      error: error.message,
      stack: error.stack,
    });

    // Exit process - uncaught exceptions leave app in undefined state
    setTimeout(() => {
      process.exit(1);
    }, 1000);
  });
};

/**
 * Graceful Shutdown Handler
 * Handle SIGTERM and SIGINT signals
 * 
 * @param {Object} server - HTTP server instance
 * @param {Object} database - Database connection instance
 */
export const setupGracefulShutdown = (server, database) => {
  const shutdown = async (signal) => {
    logger.info(`${signal} received. Starting graceful shutdown...`);

    // Stop accepting new connections
    server.close(async () => {
      logger.info('HTTP server closed');

      try {
        // Close database connections
        await database.disconnect();
        logger.info('Database connections closed');

        // Close cache connections
        // await cache.disconnect();
        // logger.info('Cache connections closed');

        logger.info('Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        logger.error('Error during shutdown:', error);
        process.exit(1);
      }
    });

    // Force shutdown after 30 seconds
    setTimeout(() => {
      logger.error('Forced shutdown due to timeout');
      process.exit(1);
    }, 30000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

export default {
  notFoundHandler,
  errorHandler,
  asyncHandler,
  handleUnhandledRejection,
  handleUncaughtException,
  setupGracefulShutdown,
};
