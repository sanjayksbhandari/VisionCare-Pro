/**
 * Validation Middleware
 * Validates request data against Joi schemas
 * 
 * @module middleware/validation
 * @author VisionCare Pro Team
 */

import { ValidationError } from '../utils/errors.js';
import logger from '../utils/logger.js';

/**
 * Validate request data against Joi schema
 * 
 * @param {Object} schema - Joi validation schema
 * @param {string} source - Source of data to validate ('body', 'query', 'params')
 * @returns {Function} Express middleware function
 * @throws {ValidationError} If validation fails
 * 
 * @example
 * router.post('/users', validate(userValidators.create, 'body'), controller.create);
 * router.get('/users/:id', validate(userValidators.getById, 'params'), controller.getById);
 * router.get('/users', validate(userValidators.list, 'query'), controller.list);
 */
export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      // Get data from specified source
      const data = req[source];

      // Validate data against schema
      const { error, value } = schema.validate(data, {
        abortEarly: false, // Collect all errors
        stripUnknown: true, // Remove unknown keys
        convert: true, // Type conversion
      });

      if (error) {
        // Format validation errors
        const errors = error.details.map((detail) => ({
          field: detail.path.join('.'),
          message: detail.message,
        }));

        logger.warn(`Validation failed for ${source}:`, {
          errors,
          data,
        });

        throw new ValidationError('Validation failed', errors);
      }

      // Replace request data with validated and sanitized value
      req[source] = value;

      next();
    } catch (err) {
      if (err instanceof ValidationError) {
        next(err);
      } else {
        logger.error('Validation middleware error:', err);
        next(new ValidationError('Validation error occurred'));
      }
    }
  };
};

/**
 * Validate request body
 * Shorthand for validate(schema, 'body')
 * 
 * @param {Object} schema - Joi validation schema
 * @returns {Function} Express middleware function
 */
export const validateBody = (schema) => validate(schema, 'body');

/**
 * Validate request query parameters
 * Shorthand for validate(schema, 'query')
 * 
 * @param {Object} schema - Joi validation schema
 * @returns {Function} Express middleware function
 */
export const validateQuery = (schema) => validate(schema, 'query');

/**
 * Validate request URL parameters
 * Shorthand for validate(schema, 'params')
 * 
 * @param {Object} schema - Joi validation schema
 * @returns {Function} Express middleware function
 */
export const validateParams = (schema) => validate(schema, 'params');

/**
 * Validate multiple sources
 * Validates body, query, and params with different schemas
 * 
 * @param {Object} schemas - Object with body, query, params schemas
 * @returns {Function} Express middleware function
 * 
 * @example
 * router.post('/users/:id/appointments',
 *   validateAll({
 *     params: validators.getById,
 *     body: validators.createAppointment,
 *     query: validators.pagination
 *   }),
 *   controller.create
 * );
 */
export const validateAll = (schemas) => {
  return (req, res, next) => {
    try {
      const allErrors = [];

      // Validate each source
      for (const [source, schema] of Object.entries(schemas)) {
        if (!schema) continue;

        const data = req[source];
        const { error, value } = schema.validate(data, {
          abortEarly: false,
          stripUnknown: true,
          convert: true,
        });

        if (error) {
          const errors = error.details.map((detail) => ({
            source,
            field: detail.path.join('.'),
            message: detail.message,
          }));
          allErrors.push(...errors);
        } else {
          // Replace with validated value
          req[source] = value;
        }
      }

      if (allErrors.length > 0) {
        logger.warn('Multi-source validation failed:', { errors: allErrors });
        throw new ValidationError('Validation failed', allErrors);
      }

      next();
    } catch (err) {
      if (err instanceof ValidationError) {
        next(err);
      } else {
        logger.error('Multi-source validation error:', err);
        next(new ValidationError('Validation error occurred'));
      }
    }
  };
};

/**
 * Validate file upload
 * Checks file size, type, and count
 * 
 * @param {Object} options - Validation options
 * @param {number} options.maxSize - Maximum file size in bytes
 * @param {string[]} options.allowedTypes - Allowed MIME types
 * @param {number} options.maxCount - Maximum number of files
 * @param {boolean} options.required - Is file required
 * @returns {Function} Express middleware function
 * 
 * @example
 * router.post('/upload',
 *   validateFile({
 *     maxSize: 5 * 1024 * 1024, // 5MB
 *     allowedTypes: ['image/jpeg', 'image/png'],
 *     maxCount: 5,
 *     required: true
 *   }),
 *   controller.upload
 * );
 */
export const validateFile = (options = {}) => {
  const {
    maxSize = 10 * 1024 * 1024, // 10MB default
    allowedTypes = [],
    maxCount = 1,
    required = false,
  } = options;

  return (req, res, next) => {
    try {
      const files = req.files || [];
      const file = req.file;

      // Check if file is required
      if (required && !file && files.length === 0) {
        throw new ValidationError('File is required');
      }

      // No file uploaded and not required
      if (!file && files.length === 0) {
        return next();
      }

      // Validate single file
      if (file) {
        validateSingleFile(file, maxSize, allowedTypes);
      }

      // Validate multiple files
      if (files.length > 0) {
        // Check count
        if (files.length > maxCount) {
          throw new ValidationError(`Maximum ${maxCount} files allowed`);
        }

        // Validate each file
        files.forEach((f) => validateSingleFile(f, maxSize, allowedTypes));
      }

      next();
    } catch (err) {
      if (err instanceof ValidationError) {
        next(err);
      } else {
        logger.error('File validation error:', err);
        next(new ValidationError('File validation failed'));
      }
    }
  };
};

/**
 * Validate single file
 * Helper function for validateFile
 * 
 * @param {Object} file - Multer file object
 * @param {number} maxSize - Maximum file size
 * @param {string[]} allowedTypes - Allowed MIME types
 * @throws {ValidationError} If file is invalid
 */
function validateSingleFile(file, maxSize, allowedTypes) {
  // Check file size
  if (file.size > maxSize) {
    throw new ValidationError(
      `File ${file.originalname} exceeds maximum size of ${maxSize / (1024 * 1024)}MB`
    );
  }

  // Check file type
  if (allowedTypes.length > 0 && !allowedTypes.includes(file.mimetype)) {
    throw new ValidationError(
      `File ${file.originalname} has invalid type. Allowed types: ${allowedTypes.join(', ')}`
    );
  }
}

/**
 * Sanitize request data
 * Remove potentially dangerous characters from strings
 * 
 * @param {string[]} fields - Fields to sanitize (defaults to all string fields)
 * @returns {Function} Express middleware function
 */
export const sanitize = (fields = []) => {
  return (req, res, next) => {
    try {
      // Sanitize body
      if (req.body) {
        req.body = sanitizeObject(req.body, fields);
      }

      // Sanitize query
      if (req.query) {
        req.query = sanitizeObject(req.query, fields);
      }

      // Sanitize params
      if (req.params) {
        req.params = sanitizeObject(req.params, fields);
      }

      next();
    } catch (error) {
      logger.error('Sanitization error:', error);
      next(error);
    }
  };
};

/**
 * Sanitize object recursively
 * 
 * @param {Object} obj - Object to sanitize
 * @param {string[]} fields - Specific fields to sanitize (empty = all)
 * @returns {Object} Sanitized object
 */
function sanitizeObject(obj, fields) {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  const sanitized = Array.isArray(obj) ? [] : {};

  for (const [key, value] of Object.entries(obj)) {
    // Skip if specific fields provided and this isn't one of them
    if (fields.length > 0 && !fields.includes(key)) {
      sanitized[key] = value;
      continue;
    }

    // Sanitize strings
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value);
    }
    // Recursively sanitize objects and arrays
    else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeObject(value, fields);
    }
    // Keep other types as-is
    else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Sanitize string
 * Remove potentially dangerous characters
 * 
 * @param {string} str - String to sanitize
 * @returns {string} Sanitized string
 */
function sanitizeString(str) {
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove inline event handlers
    .trim();
}

export default {
  validate,
  validateBody,
  validateQuery,
  validateParams,
  validateAll,
  validateFile,
  sanitize,
};
