/**
 * Helper Utilities
 * Common utility functions used throughout the application
 * 
 * @module utils/helpers
 * @author VisionCare Pro Team
 */

import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config/environment.js';
import { REGEX } from './constants.js';

/**
 * Password Utilities
 */
export const passwordHelper = {
  /**
   * Hash password using bcrypt
   * @param {string} password - Plain text password
   * @returns {Promise<string>} Hashed password
   */
  async hash(password) {
    return bcrypt.hash(password, config.security.bcryptSaltRounds);
  },

  /**
   * Compare password with hash
   * @param {string} password - Plain text password
   * @param {string} hash - Hashed password
   * @returns {Promise<boolean>} Match result
   */
  async compare(password, hash) {
    return bcrypt.compare(password, hash);
  },

  /**
   * Generate random password
   * @param {number} length - Password length (default: 12)
   * @returns {string} Random password
   */
  generate(length = 12) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@$!%*?&';
    let password = '';
    
    // Ensure at least one of each required character type
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
    password += '0123456789'[Math.floor(Math.random() * 10)];
    password += '@$!%*?&'[Math.floor(Math.random() * 7)];

    // Fill remaining characters
    for (let i = password.length; i < length; i++) {
      password += chars[Math.floor(Math.random() * chars.length)];
    }

    // Shuffle the password
    return password
      .split('')
      .sort(() => 0.5 - Math.random())
      .join('');
  },

  /**
   * Validate password strength
   * @param {string} password - Password to validate
   * @returns {Object} Validation result
   */
  validateStrength(password) {
    const result = {
      isValid: false,
      strength: 'weak',
      errors: [],
    };

    if (password.length < 8) {
      result.errors.push('Password must be at least 8 characters long');
    }
    if (!/[a-z]/.test(password)) {
      result.errors.push('Password must contain at least one lowercase letter');
    }
    if (!/[A-Z]/.test(password)) {
      result.errors.push('Password must contain at least one uppercase letter');
    }
    if (!/\d/.test(password)) {
      result.errors.push('Password must contain at least one number');
    }
    if (!/[@$!%*?&]/.test(password)) {
      result.errors.push('Password must contain at least one special character');
    }

    if (result.errors.length === 0) {
      result.isValid = true;
      
      // Determine strength
      if (password.length >= 12 && /[A-Z].*[A-Z]/.test(password) && /\d.*\d/.test(password)) {
        result.strength = 'strong';
      } else if (password.length >= 10) {
        result.strength = 'medium';
      }
    }

    return result;
  },
};

/**
 * JWT Token Utilities
 */
export const tokenHelper = {
  /**
   * Generate JWT access token
   * @param {Object} payload - Token payload
   * @returns {string} JWT token
   */
  generateAccessToken(payload) {
    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
      algorithm: config.jwt.algorithm,
    });
  },

  /**
   * Generate JWT refresh token
   * @param {Object} payload - Token payload
   * @returns {string} JWT refresh token
   */
  generateRefreshToken(payload) {
    return jwt.sign(payload, config.jwt.refreshSecret, {
      expiresIn: config.jwt.refreshExpiresIn,
      algorithm: config.jwt.algorithm,
    });
  },

  /**
   * Verify JWT token
   * @param {string} token - JWT token
   * @param {boolean} isRefreshToken - Is this a refresh token?
   * @returns {Object} Decoded payload
   * @throws {Error} If token is invalid
   */
  verify(token, isRefreshToken = false) {
    const secret = isRefreshToken ? config.jwt.refreshSecret : config.jwt.secret;
    return jwt.verify(token, secret);
  },

  /**
   * Decode JWT token without verification
   * @param {string} token - JWT token
   * @returns {Object} Decoded payload
   */
  decode(token) {
    return jwt.decode(token);
  },
};

/**
 * String Utilities
 */
export const stringHelper = {
  /**
   * Generate random string
   * @param {number} length - String length
   * @returns {string} Random string
   */
  random(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  },

  /**
   * Generate UUID v4
   * @returns {string} UUID
   */
  uuid() {
    return crypto.randomUUID();
  },

  /**
   * Slugify string
   * @param {string} text - Text to slugify
   * @returns {string} Slugified text
   */
  slugify(text) {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '');
  },

  /**
   * Capitalize first letter
   * @param {string} text - Text to capitalize
   * @returns {string} Capitalized text
   */
  capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  },

  /**
   * Truncate string
   * @param {string} text - Text to truncate
   * @param {number} length - Maximum length
   * @param {string} suffix - Suffix to add (default: '...')
   * @returns {string} Truncated text
   */
  truncate(text, length = 50, suffix = '...') {
    if (text.length <= length) return text;
    return text.substring(0, length) + suffix;
  },

  /**
   * Mask sensitive data
   * @param {string} text - Text to mask
   * @param {number} visibleChars - Number of visible characters at end
   * @returns {string} Masked text
   */
  mask(text, visibleChars = 4) {
    if (text.length <= visibleChars) return text;
    return '*'.repeat(text.length - visibleChars) + text.slice(-visibleChars);
  },
};

/**
 * Validation Utilities
 */
export const validationHelper = {
  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean} Validation result
   */
  isValidEmail(email) {
    return REGEX.EMAIL.test(email);
  },

  /**
   * Validate phone number format
   * @param {string} phone - Phone number to validate
   * @returns {boolean} Validation result
   */
  isValidPhone(phone) {
    return REGEX.PHONE.test(phone);
  },

  /**
   * Validate UUID format
   * @param {string} uuid - UUID to validate
   * @returns {boolean} Validation result
   */
  isValidUUID(uuid) {
    return REGEX.UUID.test(uuid);
  },

  /**
   * Validate password format
   * @param {string} password - Password to validate
   * @returns {boolean} Validation result
   */
  isValidPassword(password) {
    return REGEX.PASSWORD.test(password);
  },

  /**
   * Sanitize HTML input
   * @param {string} input - Input to sanitize
   * @returns {string} Sanitized input
   */
  sanitizeHTML(input) {
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  },
};

/**
 * Date/Time Utilities
 */
export const dateHelper = {
  /**
   * Format date to ISO string
   * @param {Date} date - Date object
   * @returns {string} ISO string
   */
  toISO(date = new Date()) {
    return date.toISOString();
  },

  /**
   * Add days to date
   * @param {Date} date - Date object
   * @param {number} days - Number of days to add
   * @returns {Date} New date
   */
  addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  },

  /**
   * Add hours to date
   * @param {Date} date - Date object
   * @param {number} hours - Number of hours to add
   * @returns {Date} New date
   */
  addHours(date, hours) {
    const result = new Date(date);
    result.setHours(result.getHours() + hours);
    return result;
  },

  /**
   * Check if date is past
   * @param {Date} date - Date to check
   * @returns {boolean} Is past
   */
  isPast(date) {
    return new Date(date) < new Date();
  },

  /**
   * Check if date is future
   * @param {Date} date - Date to check
   * @returns {boolean} Is future
   */
  isFuture(date) {
    return new Date(date) > new Date();
  },

  /**
   * Get date difference in days
   * @param {Date} date1 - First date
   * @param {Date} date2 - Second date
   * @returns {number} Difference in days
   */
  diffInDays(date1, date2) {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round(Math.abs((date1 - date2) / oneDay));
  },

  /**
   * Format date to readable string
   * @param {Date} date - Date object
   * @returns {string} Formatted date
   */
  formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(date));
  },

  /**
   * Format time to readable string
   * @param {Date} date - Date object
   * @returns {string} Formatted time
   */
  formatTime(date) {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  },
};

/**
 * Number/Currency Utilities
 */
export const numberHelper = {
  /**
   * Format number as currency
   * @param {number} amount - Amount to format
   * @param {string} currency - Currency code (default: 'USD')
   * @returns {string} Formatted currency
   */
  formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  },

  /**
   * Round to decimal places
   * @param {number} number - Number to round
   * @param {number} decimals - Decimal places
   * @returns {number} Rounded number
   */
  round(number, decimals = 2) {
    return Math.round(number * Math.pow(10, decimals)) / Math.pow(10, decimals);
  },

  /**
   * Generate random number in range
   * @param {number} min - Minimum value
   * @param {number} max - Maximum value
   * @returns {number} Random number
   */
  random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },
};

/**
 * Object Utilities
 */
export const objectHelper = {
  /**
   * Remove undefined/null values from object
   * @param {Object} obj - Object to clean
   * @returns {Object} Cleaned object
   */
  removeEmpty(obj) {
    return Object.fromEntries(
      Object.entries(obj).filter(([_, value]) => value !== undefined && value !== null)
    );
  },

  /**
   * Pick specific keys from object
   * @param {Object} obj - Source object
   * @param {Array} keys - Keys to pick
   * @returns {Object} New object with picked keys
   */
  pick(obj, keys) {
    return keys.reduce((result, key) => {
      if (obj.hasOwnProperty(key)) {
        result[key] = obj[key];
      }
      return result;
    }, {});
  },

  /**
   * Omit specific keys from object
   * @param {Object} obj - Source object
   * @param {Array} keys - Keys to omit
   * @returns {Object} New object without omitted keys
   */
  omit(obj, keys) {
    return Object.fromEntries(Object.entries(obj).filter(([key]) => !keys.includes(key)));
  },
};

/**
 * Array Utilities
 */
export const arrayHelper = {
  /**
   * Remove duplicates from array
   * @param {Array} arr - Array with duplicates
   * @returns {Array} Array without duplicates
   */
  unique(arr) {
    return [...new Set(arr)];
  },

  /**
   * Chunk array into smaller arrays
   * @param {Array} arr - Array to chunk
   * @param {number} size - Chunk size
   * @returns {Array} Array of chunks
   */
  chunk(arr, size) {
    return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
      arr.slice(i * size, i * size + size)
    );
  },

  /**
   * Shuffle array
   * @param {Array} arr - Array to shuffle
   * @returns {Array} Shuffled array
   */
  shuffle(arr) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  },
};

export default {
  passwordHelper,
  tokenHelper,
  stringHelper,
  validationHelper,
  dateHelper,
  numberHelper,
  objectHelper,
  arrayHelper,
};
