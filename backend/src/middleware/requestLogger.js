/**
 * Request Logger Middleware
 * Logs HTTP requests with detailed information
 * 
 * @module middleware/requestLogger
 * @author VisionCare Pro Team
 */

import morgan from 'morgan';
import logger from '../utils/logger.js';
import config from '../config/environment.js';

/**
 * Morgan token for user ID
 */
morgan.token('user-id', (req) => {
  return req.user?.id || 'guest';
});

/**
 * Morgan token for user email
 */
morgan.token('user-email', (req) => {
  return req.user?.email || 'anonymous';
});

/**
 * Morgan token for request body (sanitized)
 */
morgan.token('body', (req) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return '-';
  }

  // Sanitize sensitive data
  const sanitized = { ...req.body };
  const sensitiveFields = ['password', 'newPassword', 'currentPassword', 'token', 'refreshToken'];
  
  for (const field of sensitiveFields) {
    if (sanitized[field]) {
      sanitized[field] = '***REDACTED***';
    }
  }

  return JSON.stringify(sanitized);
});

/**
 * Morgan token for response time in ms
 */
morgan.token('response-time-ms', (req, res) => {
  if (!req._startAt || !res._startAt) {
    return '-';
  }

  const ms =
    (res._startAt[0] - req._startAt[0]) * 1000 +
    (res._startAt[1] - req._startAt[1]) / 1000000;

  return ms.toFixed(3);
});

/**
 * Custom format for development
 */
const developmentFormat =
  ':method :url :status :response-time ms - :res[content-length] - User: :user-email';

/**
 * Custom format for production
 */
const productionFormat = JSON.stringify({
  method: ':method',
  url: ':url',
  status: ':status',
  contentLength: ':res[content-length]',
  responseTime: ':response-time-ms',
  userId: ':user-id',
  userEmail: ':user-email',
  userAgent: ':user-agent',
  ip: ':remote-addr',
  timestamp: ':date[iso]',
});

/**
 * Stream object to pipe Morgan logs to Winston
 */
const stream = {
  write: (message) => {
    // Remove trailing newline
    const cleanMessage = message.trim();
    
    // Parse JSON if in production format
    if (config.isProduction()) {
      try {
        const log = JSON.parse(cleanMessage);
        logger.http('HTTP Request', log);
      } catch (error) {
        logger.http(cleanMessage);
      }
    } else {
      logger.http(cleanMessage);
    }
  },
};

/**
 * Request Logger Middleware
 * Uses Morgan to log HTTP requests
 */
export const requestLogger = morgan(
  config.isDevelopment() ? developmentFormat : productionFormat,
  {
    stream,
    skip: (req) => {
      // Skip logging for health check endpoints
      return req.url === '/health' || req.url === '/api/health';
    },
  }
);

/**
 * Detailed Request Logger
 * Logs detailed request information including body and headers
 */
export const detailedRequestLogger = (req, res, next) => {
  const startTime = Date.now();

  // Log request
  logger.info('Incoming Request', {
    method: req.method,
    url: req.originalUrl,
    query: req.query,
    body: sanitizeBody(req.body),
    headers: sanitizeHeaders(req.headers),
    ip: req.ip,
    userAgent: req.get('user-agent'),
    userId: req.user?.id,
    userEmail: req.user?.email,
  });

  // Capture response
  const originalSend = res.send;
  res.send = function (data) {
    const duration = Date.now() - startTime;

    // Log response
    logger.info('Outgoing Response', {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      contentLength: res.get('content-length'),
      userId: req.user?.id,
    });

    return originalSend.call(this, data);
  };

  next();
};

/**
 * API Analytics Logger
 * Logs detailed analytics for API usage
 */
export const analyticsLogger = (req, res, next) => {
  const startTime = Date.now();

  // Capture response finish event
  res.on('finish', () => {
    const duration = Date.now() - startTime;

    // Log analytics data
    logger.business('API Analytics', {
      timestamp: new Date().toISOString(),
      method: req.method,
      endpoint: req.route?.path || req.originalUrl,
      statusCode: res.statusCode,
      duration,
      userId: req.user?.id,
      userRole: req.user?.role,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      contentLength: res.get('content-length'),
      success: res.statusCode < 400,
    });
  });

  next();
};

/**
 * Performance Logger
 * Warns if request takes too long
 */
export const performanceLogger = (thresholdMs = 1000) => {
  return (req, res, next) => {
    const startTime = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - startTime;

      if (duration > thresholdMs) {
        logger.warn('Slow Request Detected', {
          method: req.method,
          url: req.originalUrl,
          duration: `${duration}ms`,
          threshold: `${thresholdMs}ms`,
          userId: req.user?.id,
          statusCode: res.statusCode,
        });
      }
    });

    next();
  };
};

/**
 * Error Request Logger
 * Logs requests that result in errors
 */
export const errorRequestLogger = (req, res, next) => {
  res.on('finish', () => {
    if (res.statusCode >= 400) {
      logger.warn('Error Response', {
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode,
        userId: req.user?.id,
        ip: req.ip,
        query: req.query,
        body: sanitizeBody(req.body),
      });
    }
  });

  next();
};

/**
 * Security Event Logger
 * Logs security-relevant events
 */
export const securityLogger = (req, res, next) => {
  // Log authentication attempts
  if (req.path.includes('/auth/login') || req.path.includes('/auth/register')) {
    logger.security('Authentication Attempt', {
      path: req.path,
      email: req.body?.email,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
  }

  // Log admin access
  if (req.user?.role === 'admin') {
    logger.security('Admin Access', {
      method: req.method,
      url: req.originalUrl,
      userId: req.user.id,
      email: req.user.email,
      ip: req.ip,
    });
  }

  next();
};

/**
 * Sanitize request body for logging
 * Removes sensitive information
 * 
 * @param {Object} body - Request body
 * @returns {Object} Sanitized body
 */
function sanitizeBody(body) {
  if (!body || typeof body !== 'object') {
    return body;
  }

  const sanitized = { ...body };
  const sensitiveFields = [
    'password',
    'newPassword',
    'currentPassword',
    'token',
    'refreshToken',
    'accessToken',
    'apiKey',
    'secret',
    'cvv',
    'cardNumber',
  ];

  for (const field of sensitiveFields) {
    if (sanitized[field]) {
      sanitized[field] = '***REDACTED***';
    }
  }

  return sanitized;
}

/**
 * Sanitize request headers for logging
 * Removes sensitive information
 * 
 * @param {Object} headers - Request headers
 * @returns {Object} Sanitized headers
 */
function sanitizeHeaders(headers) {
  if (!headers || typeof headers !== 'object') {
    return headers;
  }

  const sanitized = { ...headers };
  const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key'];

  for (const header of sensitiveHeaders) {
    if (sanitized[header]) {
      sanitized[header] = '***REDACTED***';
    }
  }

  return sanitized;
}

/**
 * Request ID Middleware
 * Adds unique request ID to each request
 */
export const requestId = (req, res, next) => {
  const requestId =
    req.get('x-request-id') || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  req.id = requestId;
  res.setHeader('x-request-id', requestId);

  next();
};

/**
 * Response Time Header Middleware
 * Adds X-Response-Time header to response
 */
export const responseTime = (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    res.setHeader('X-Response-Time', `${duration}ms`);
  });

  next();
};

export default {
  requestLogger,
  detailedRequestLogger,
  analyticsLogger,
  performanceLogger,
  errorRequestLogger,
  securityLogger,
  requestId,
  responseTime,
};
