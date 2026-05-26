/**
 * Rate Limiter Middleware
 * Protects against abuse by limiting request rates
 * 
 * @module middleware/rateLimiter
 * @author VisionCare Pro Team
 */

import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Cache from '../config/cache.js';
import logger from '../utils/logger.js';
import { RATE_LIMITS } from '../utils/constants.js';
import { RateLimitError } from '../utils/errors.js';

/**
 * Create rate limiter with Redis store
 * 
 * @param {Object} options - Rate limiter options
 * @returns {Function} Rate limiter middleware
 */
function createRateLimiter(options) {
  const {
    windowMs,
    max,
    message,
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
    keyGenerator = undefined,
  } = options;

  const limiterOptions = {
    windowMs,
    max,
    message,
    skipSuccessfulRequests,
    skipFailedRequests,
    standardHeaders: true, // Return rate limit info in RateLimit-* headers
    legacyHeaders: false, // Disable X-RateLimit-* headers

    // Custom key generator (default is IP)
    keyGenerator: keyGenerator || ((req) => {
      // Use user ID if authenticated, otherwise IP
      return req.user?.id || req.ip;
    }),

    // Handler when limit is exceeded
    handler: (req, res) => {
      logger.security(`Rate limit exceeded for ${req.ip} (${req.user?.email || 'guest'})`);
      
      throw new RateLimitError(message || 'Too many requests, please try again later');
    },

    // Skip function - can be used to whitelist IPs
    skip: (req) => {
      // Don't rate limit health checks
      if (req.path === '/health' || req.path === '/api/health') {
        return true;
      }
      return false;
    },
  };

  if (Cache.client) {
    limiterOptions.store = new RedisStore({
      sendCommand: (...args) => Cache.client.sendCommand(args),
      prefix: 'rate-limit:',
    });
  }

  return rateLimit(limiterOptions);
}

/**
 * General API Rate Limiter
 * Applies to all API routes
 */
export const apiLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.GENERAL.WINDOW_MS,
  max: RATE_LIMITS.GENERAL.MAX_REQUESTS,
  message: 'Too many requests from this IP, please try again later',
});

/**
 * Authentication Rate Limiter
 * Stricter limits for auth endpoints (login, register)
 */
export const authLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.AUTH.WINDOW_MS,
  max: RATE_LIMITS.AUTH.MAX_REQUESTS,
  message: 'Too many authentication attempts, please try again later',
  skipSuccessfulRequests: true, // Don't count successful logins
  keyGenerator: (req) => {
    // Use email if provided, otherwise IP
    return req.body?.email || req.ip;
  },
});

/**
 * Password Reset Rate Limiter
 * Limit password reset requests
 */
export const passwordResetLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.PASSWORD_RESET.WINDOW_MS,
  max: RATE_LIMITS.PASSWORD_RESET.MAX_REQUESTS,
  message: 'Too many password reset attempts, please try again later',
  keyGenerator: (req) => {
    return req.body?.email || req.ip;
  },
});

/**
 * Email Verification Rate Limiter
 * Limit email verification resend requests
 */
export const emailVerificationLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.EMAIL_VERIFICATION.WINDOW_MS,
  max: RATE_LIMITS.EMAIL_VERIFICATION.MAX_REQUESTS,
  message: 'Too many verification email requests, please try again later',
});

/**
 * File Upload Rate Limiter
 * Limit file upload requests
 */
export const uploadLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.UPLOAD.WINDOW_MS,
  max: RATE_LIMITS.UPLOAD.MAX_REQUESTS,
  message: 'Too many upload requests, please try again later',
});

/**
 * Payment Rate Limiter
 * Limit payment processing requests
 */
export const paymentLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.PAYMENT.WINDOW_MS,
  max: RATE_LIMITS.PAYMENT.MAX_REQUESTS,
  message: 'Too many payment attempts, please try again later',
  skipSuccessfulRequests: false, // Count all payment attempts
});

/**
 * Search Rate Limiter
 * Limit search requests to prevent abuse
 */
export const searchLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.SEARCH.WINDOW_MS,
  max: RATE_LIMITS.SEARCH.MAX_REQUESTS,
  message: 'Too many search requests, please try again later',
});

/**
 * Admin Actions Rate Limiter
 * Less strict limits for admin operations
 */
export const adminLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // 500 requests per 15 minutes
  message: 'Too many admin requests, please try again later',
});

/**
 * Custom Rate Limiter
 * Create custom rate limiter with specific options
 * 
 * @param {number} windowMinutes - Time window in minutes
 * @param {number} maxRequests - Maximum requests in window
 * @param {string} message - Error message
 * @returns {Function} Rate limiter middleware
 * 
 * @example
 * const customLimiter = createCustomLimiter(10, 100, 'Custom limit exceeded');
 * router.use('/api/custom', customLimiter);
 */
export const createCustomLimiter = (windowMinutes, maxRequests, message) => {
  return createRateLimiter({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    message: message || 'Rate limit exceeded',
  });
};

/**
 * IP-based Rate Limiter
 * Only use IP address for rate limiting (ignore user authentication)
 * 
 * @param {number} windowMinutes - Time window in minutes
 * @param {number} maxRequests - Maximum requests in window
 * @returns {Function} Rate limiter middleware
 */
export const ipBasedLimiter = (windowMinutes, maxRequests) => {
  return createRateLimiter({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    message: 'Too many requests from this IP',
    keyGenerator: (req) => req.ip, // Always use IP
  });
};

/**
 * User-based Rate Limiter
 * Only use user ID for rate limiting (requires authentication)
 * 
 * @param {number} windowMinutes - Time window in minutes
 * @param {number} maxRequests - Maximum requests in window
 * @returns {Function} Rate limiter middleware
 */
export const userBasedLimiter = (windowMinutes, maxRequests) => {
  return createRateLimiter({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    message: 'Too many requests, please try again later',
    keyGenerator: (req) => {
      if (!req.user?.id) {
        throw new RateLimitError('Authentication required for this endpoint');
      }
      return req.user.id;
    },
  });
};

/**
 * Endpoint-specific Rate Limiter
 * Different limits for different endpoints
 * 
 * @param {Object} config - Configuration object mapping paths to limits
 * @returns {Function} Middleware function
 * 
 * @example
 * app.use(endpointSpecificLimiter({
 *   '/api/auth/login': { windowMinutes: 15, maxRequests: 5 },
 *   '/api/users': { windowMinutes: 15, maxRequests: 100 },
 * }));
 */
export const endpointSpecificLimiter = (config) => {
  const limiters = {};

  // Create rate limiters for each endpoint
  for (const [path, options] of Object.entries(config)) {
    limiters[path] = createRateLimiter({
      windowMs: options.windowMinutes * 60 * 1000,
      max: options.maxRequests,
      message: options.message || 'Rate limit exceeded',
    });
  }

  return (req, res, next) => {
    const limiter = limiters[req.path];
    
    if (limiter) {
      return limiter(req, res, next);
    }

    next();
  };
};

/**
 * Sliding Window Counter
 * More accurate rate limiting using sliding window algorithm
 * 
 * @param {number} windowSeconds - Time window in seconds
 * @param {number} maxRequests - Maximum requests in window
 * @returns {Function} Middleware function
 */
export const slidingWindowLimiter = (windowSeconds, maxRequests) => {
  return async (req, res, next) => {
    try {
      const key = `sliding:${req.user?.id || req.ip}:${Date.now()}`;
      const now = Date.now();
      const windowStart = now - windowSeconds * 1000;

      // Clean old entries
      const pattern = `sliding:${req.user?.id || req.ip}:*`;
      const keys = await Cache.keys(pattern);
      
      // Count requests in window
      let count = 0;
      for (const k of keys) {
        const timestamp = parseInt(k.split(':')[2]);
        if (timestamp >= windowStart) {
          count++;
        } else {
          // Delete old keys
          await Cache.del(k);
        }
      }

      if (count >= maxRequests) {
        logger.security(`Sliding window rate limit exceeded for ${req.ip}`);
        throw new RateLimitError('Too many requests, please try again later');
      }

      // Record this request
      await Cache.set(key, '1', windowSeconds);

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default {
  apiLimiter,
  authLimiter,
  passwordResetLimiter,
  emailVerificationLimiter,
  uploadLimiter,
  paymentLimiter,
  searchLimiter,
  adminLimiter,
  createCustomLimiter,
  ipBasedLimiter,
  userBasedLimiter,
  endpointSpecificLimiter,
  slidingWindowLimiter,
};
