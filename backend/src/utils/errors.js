/**
 * Custom Error Classes
 * Provides domain-specific error types
 * 
 * @module utils/errors
 * @author VisionCare Pro Team
 */

import { HTTP_STATUS, ERROR_CODES } from './constants.js';

/**
 * Base Application Error
 * @extends Error
 */
export class AppError extends Error {
  /**
   * Create an application error
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   * @param {string} code - Error code
   * @param {boolean} isOperational - Is this an operational error?
   */
  constructor(
    message,
    statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    code = ERROR_CODES.INTERNAL_SERVER_ERROR,
    isOperational = true
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;
    this.timestamp = new Date().toISOString();
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation Error
 * Used for input validation failures
 */
export class ValidationError extends AppError {
  /**
   * Create a validation error
   * @param {string} message - Error message
   * @param {Array} details - Validation error details
   */
  constructor(message = 'Validation failed', details = []) {
    super(message, HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
    this.details = details;
    this.name = 'ValidationError';
  }
}

/**
 * Authentication Error
 * Used for authentication failures
 */
export class AuthenticationError extends AppError {
  /**
   * Create an authentication error
   * @param {string} message - Error message
   */
  constructor(message = 'Authentication failed') {
    super(message, HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.AUTHENTICATION_ERROR);
    this.name = 'AuthenticationError';
  }
}

/**
 * Authorization Error
 * Used for authorization/permission failures
 */
export class AuthorizationError extends AppError {
  /**
   * Create an authorization error
   * @param {string} message - Error message
   */
  constructor(message = 'Access forbidden') {
    super(message, HTTP_STATUS.FORBIDDEN, ERROR_CODES.AUTHORIZATION_ERROR);
    this.name = 'AuthorizationError';
  }
}

/**
 * Not Found Error
 * Used when requested resource is not found
 */
export class NotFoundError extends AppError {
  /**
   * Create a not found error
   * @param {string} message - Error message
   * @param {string} resource - Resource name
   */
  constructor(message = 'Resource not found', resource = null) {
    super(message, HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND_ERROR);
    this.resource = resource;
    this.name = 'NotFoundError';
  }
}

/**
 * Conflict Error
 * Used for resource conflicts (e.g., duplicate entries)
 */
export class ConflictError extends AppError {
  /**
   * Create a conflict error
   * @param {string} message - Error message
   */
  constructor(message = 'Resource conflict') {
    super(message, HTTP_STATUS.CONFLICT, ERROR_CODES.CONFLICT_ERROR);
    this.name = 'ConflictError';
  }
}

/**
 * Database Error
 * Used for database operation failures
 */
export class DatabaseError extends AppError {
  /**
   * Create a database error
   * @param {string} message - Error message
   * @param {Error} originalError - Original database error
   */
  constructor(message = 'Database operation failed', originalError = null) {
    super(message, HTTP_STATUS.INTERNAL_SERVER_ERROR, ERROR_CODES.DATABASE_ERROR);
    this.originalError = originalError;
    this.name = 'DatabaseError';
  }
}

/**
 * Payment Error
 * Used for payment processing failures
 */
export class PaymentError extends AppError {
  /**
   * Create a payment error
   * @param {string} message - Error message
   * @param {string} gateway - Payment gateway name
   */
  constructor(message = 'Payment processing failed', gateway = null) {
    super(message, HTTP_STATUS.BAD_REQUEST, ERROR_CODES.PAYMENT_ERROR);
    this.gateway = gateway;
    this.name = 'PaymentError';
  }
}

/**
 * External Service Error
 * Used when external service call fails
 */
export class ExternalServiceError extends AppError {
  /**
   * Create an external service error
   * @param {string} message - Error message
   * @param {string} service - Service name
   */
  constructor(message = 'External service unavailable', service = null) {
    super(message, HTTP_STATUS.SERVICE_UNAVAILABLE, ERROR_CODES.EXTERNAL_SERVICE_ERROR);
    this.service = service;
    this.name = 'ExternalServiceError';
  }
}

/**
 * Rate Limit Error
 * Used when rate limit is exceeded
 */
export class RateLimitError extends AppError {
  /**
   * Create a rate limit error
   * @param {string} message - Error message
   * @param {number} retryAfter - Seconds until retry is allowed
   */
  constructor(message = 'Too many requests', retryAfter = null) {
    super(message, HTTP_STATUS.TOO_MANY_REQUESTS, 'RATE_LIMIT_ERROR');
    this.retryAfter = retryAfter;
    this.name = 'RateLimitError';
  }
}

export default {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  DatabaseError,
  PaymentError,
  ExternalServiceError,
  RateLimitError,
};
