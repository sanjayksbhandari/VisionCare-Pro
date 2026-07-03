/**
 * Logger Utility
 * Implements Winston logger for application-wide logging
 * 
 * @module utils/logger
 * @author VisionCare Pro Team
 */

import winston from 'winston';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import config from '../config/environment.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Custom log format
 */
const customFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

/**
 * Console log format for development
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

/**
 * Winston Logger Instance
 * Provides structured logging with multiple transports
 */
const logger = winston.createLogger({
  level: config.logging.level || 'info',
  format: customFormat,
  defaultMeta: {
    service: 'visioncare-backend',
    environment: config.env,
  },
  transports: [
    // Error log file - only errors
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),

    // Combined log file - all logs
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 10,
    }),

    // HTTP log file - HTTP requests
    new winston.transports.File({
      filename: path.join(logsDir, 'http.log'),
      level: 'http',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
  exceptionHandlers: [
    new winston.transports.File({
      filename: path.join(logsDir, 'exceptions.log'),
    }),
  ],
  rejectionHandlers: [
    new winston.transports.File({
      filename: path.join(logsDir, 'rejections.log'),
    }),
  ],
});

/**
 * Console transport for development
 */
if (config.isDevelopment()) {
  logger.add(
    new winston.transports.Console({
      format: consoleFormat,
      level: 'debug',
    })
  );
}

/**
 * Enhanced logging methods with context
 */

/**
 * Log HTTP request
 * Accepts either a Morgan log line (string) or structured req/res metadata.
 */
logger.http = (reqOrMessage, res, duration) => {
  if (typeof reqOrMessage === 'string') {
    logger.log('http', reqOrMessage);
    return;
  }

  const req = reqOrMessage;
  const message = `${req.method} ${req.originalUrl}`;
  const meta = {
    method: req.method,
    url: req.originalUrl,
    status: res?.statusCode,
    duration: duration ? `${duration}ms` : undefined,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  };

  if (res?.statusCode >= 400) {
    logger.error(message, meta);
  } else {
    logger.log('http', message, meta);
  }
};

/**
 * Log database query
 * @param {string} query - SQL query
 * @param {number} duration - Query duration in ms
 * @param {number} rows - Number of rows affected
 */
logger.query = (query, duration, rows) => {
  logger.debug('Database Query', {
    query: query.substring(0, 100),
    duration: `${duration}ms`,
    rows,
  });
};

/**
 * Log authentication event
 * @param {string} event - Auth event type
 * @param {string} userId - User ID
 * @param {boolean} success - Success status
 * @param {string} message - Additional message
 */
logger.auth = (event, userId, success, message) => {
  const level = success ? 'info' : 'warn';
  logger.log(level, `Auth: ${event}`, {
    userId,
    success,
    message,
  });
};

/**
 * Log business event
 * @param {string} event - Business event name
 * @param {Object} data - Event data
 */
logger.business = (event, data) => {
  logger.info(`Business Event: ${event}`, data);
};

/**
 * Log security event
 * @param {string} event - Security event type
 * @param {Object} data - Event data
 */
logger.security = (event, data) => {
  logger.warn(`Security Event: ${event}`, data);
};

// Create stream for Morgan HTTP logger
logger.stream = {
  write: (message) => {
    logger.http(message.trim());
  },
};

export default logger;
