/**
 * Response Utility
 * Provides standardized API response formats
 * 
 * @module utils/response
 * @author VisionCare Pro Team
 */

import { HTTP_STATUS } from './constants.js';

/**
 * Success Response Format
 * @param {any} data - Response data
 * @param {string} message - Success message
 * @param {Object} meta - Additional metadata (pagination, etc.)
 * @returns {Object} Formatted success response
 */
export const successResponse = (data = null, message = 'Success', meta = {}) => {
  return {
    success: true,
    message,
    data,
    ...meta,
    timestamp: new Date().toISOString(),
  };
};

/**
 * Error Response Format
 * @param {string} message - Error message
 * @param {string} code - Error code
 * @param {Array} details - Error details array
 * @returns {Object} Formatted error response
 */
export const errorResponse = (message = 'Error occurred', code = null, details = []) => {
  return {
    success: false,
    message,
    error: {
      code,
      details,
    },
    timestamp: new Date().toISOString(),
  };
};

/**
 * Paginated Response Format
 * @param {Array} data - Data array
 * @param {Object} pagination - Pagination info
 * @param {number} pagination.page - Current page
 * @param {number} pagination.limit - Items per page
 * @param {number} pagination.total - Total items
 * @param {string} message - Success message
 * @returns {Object} Formatted paginated response
 */
export const paginatedResponse = (data, pagination, message = 'Success') => {
  const { page, limit, total } = pagination;
  const pages = Math.ceil(total / limit);

  return {
    success: true,
    message,
    data,
    pagination: {
      page,
      limit,
      total,
      pages,
      hasNext: page < pages,
      hasPrev: page > 1,
    },
    timestamp: new Date().toISOString(),
  };
};

/**
 * Send Success Response
 * @param {Object} res - Express response object
 * @param {any} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code
 * @returns {Object} Express response
 */
export const sendSuccess = (res, data = null, message = 'Success', statusCode = HTTP_STATUS.OK) => {
  return res.status(statusCode).json(successResponse(data, message));
};

/**
 * Send Error Response
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code
 * @param {string} code - Error code
 * @param {Array} details - Error details
 * @returns {Object} Express response
 */
export const sendError = (
  res,
  message = 'Error occurred',
  statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  code = null,
  details = []
) => {
  return res.status(statusCode).json(errorResponse(message, code, details));
};

/**
 * Send Paginated Response
 * @param {Object} res - Express response object
 * @param {Array} data - Data array
 * @param {Object} pagination - Pagination info
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code
 * @returns {Object} Express response
 */
export const sendPaginated = (
  res,
  data,
  pagination,
  message = 'Success',
  statusCode = HTTP_STATUS.OK
) => {
  return res.status(statusCode).json(paginatedResponse(data, pagination, message));
};

/**
 * Send Created Response
 * @param {Object} res - Express response object
 * @param {any} data - Created resource data
 * @param {string} message - Success message
 * @returns {Object} Express response
 */
export const sendCreated = (res, data, message = 'Resource created successfully') => {
  return sendSuccess(res, data, message, HTTP_STATUS.CREATED);
};

/**
 * Send No Content Response
 * @param {Object} res - Express response object
 * @returns {Object} Express response
 */
export const sendNoContent = (res) => {
  return res.status(HTTP_STATUS.NO_CONTENT).send();
};

export default {
  successResponse,
  errorResponse,
  paginatedResponse,
  sendSuccess,
  sendError,
  sendPaginated,
  sendCreated,
  sendNoContent,
};
