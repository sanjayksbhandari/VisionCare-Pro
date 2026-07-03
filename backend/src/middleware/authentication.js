/**
 * Authentication Middleware
 * Handles JWT token verification and user authentication
 * 
 * @module middleware/authentication
 * @author VisionCare Pro Team
 */

import { tokenHelper } from '../utils/helpers.js';
import { AuthenticationError } from '../utils/errors.js';
import Cache from '../config/cache.js';
import logger from '../utils/logger.js';

/**
 * Authenticate user from JWT token
 * Extracts token from Authorization header, verifies it, and attaches user to request
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @throws {AuthenticationError} If token is missing or invalid
 */
export const authenticate = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Access token is required');
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Check if token is blacklisted (logged out)
    const isBlacklisted = await Cache.get(`blacklist:${token}`);
    if (isBlacklisted) {
      throw new AuthenticationError('Token has been revoked');
    }

    // Verify and decode token
    const decoded = tokenHelper.verify(token);

    // Check if user is still active (optional: query database)
    // For now, we trust the token payload
    
    // Attach user info to request
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      isEmailVerified: decoded.isEmailVerified,
    };

    logger.debug(`User ${decoded.email} authenticated successfully`);
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new AuthenticationError('Invalid token'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new AuthenticationError('Token has expired'));
    }
    next(error);
  }
};

/**
 * Optional authentication middleware
 * Authenticates user if token is present, but doesn't fail if missing
 * Used for routes that work for both authenticated and guest users
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const optionalAuthenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(); // No token, continue as guest
    }

    const token = authHeader.substring(7);

    // Check if token is blacklisted
    const isBlacklisted = await Cache.get(`blacklist:${token}`);
    if (isBlacklisted) {
      return next(); // Blacklisted token, continue as guest
    }

    // Verify token
    const decoded = tokenHelper.verify(token);

    // Attach user info to request
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      isEmailVerified: decoded.isEmailVerified,
    };

    logger.debug(`Optional authentication: User ${decoded.email} authenticated`);
  } catch (error) {
    // Token verification failed, continue as guest
    logger.debug(`Optional authentication failed: ${error.message}`);
  }

  next();
};

/**
 * Require email verification
 * Checks if authenticated user has verified their email
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @throws {AuthenticationError} If email is not verified
 */
export const requireEmailVerification = (req, res, next) => {
  if (!req.user) {
    return next(new AuthenticationError('Authentication required'));
  }

  if (!req.user.isEmailVerified) {
    return next(new AuthenticationError('Email verification required'));
  }

  next();
};

/**
 * Verify refresh token
 * Used for token refresh endpoint
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @throws {AuthenticationError} If refresh token is invalid
 */
export const verifyRefreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new AuthenticationError('Refresh token is required');
    }

    // Check if refresh token is blacklisted
    const isBlacklisted = await Cache.get(`blacklist:refresh:${refreshToken}`);
    if (isBlacklisted) {
      throw new AuthenticationError('Refresh token has been revoked');
    }

    // Verify refresh token
    const decoded = tokenHelper.verify(refreshToken, true);

    // Attach user info to request
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    req.refreshToken = refreshToken;

    logger.debug(`Refresh token verified for user ${decoded.email}`);
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new AuthenticationError('Invalid refresh token'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new AuthenticationError('Refresh token has expired'));
    }
    next(error);
  }
};

/**
 * Check if user owns the resource
 * Compares req.user.id with req.params.id or req.params.userId
 * Admins bypass this check
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @throws {AuthenticationError} If user doesn't own the resource
 */
export const requireOwnership = (req, res, next) => {
  if (!req.user) {
    return next(new AuthenticationError('Authentication required'));
  }

  // Admins can access any resource
  if (req.user.role === 'admin') {
    return next();
  }

  // Check if user owns the resource
  const resourceUserId = req.params.id || req.params.userId;
  
  if (req.user.id !== resourceUserId) {
    return next(new AuthenticationError('You do not have permission to access this resource'));
  }

  next();
};

export default {
  authenticate,
  optionalAuthenticate,
  requireEmailVerification,
  verifyRefreshToken,
  requireOwnership,
};
