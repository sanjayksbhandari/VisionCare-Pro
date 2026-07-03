/**
 * Application Constants
 * Centralized constant values used throughout the application
 * 
 * @module utils/constants
 * @author VisionCare Pro Team
 */

/**
 * User Roles
 * Defines different user types in the system
 */
export const USER_ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  PATIENT: 'patient',
  STAFF: 'staff',
};

/**
 * Appointment Status
 * Tracks the lifecycle of an appointment
 */
export const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no-show',
};

/**
 * Appointment Types
 * Different consultation modalities
 */
export const APPOINTMENT_TYPES = {
  IN_PERSON: 'IN_PERSON',
  VIDEO_CONSULTATION: 'VIDEO_CONSULTATION',
  PHONE_CALL: 'PHONE_CALL',
};

/**
 * Payment Status
 * Tracks payment state
 */
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

/**
 * Payment Methods
 * Available payment methods
 */
export const PAYMENT_METHODS = {
  CREDIT_CARD: 'card',
  DEBIT_CARD: 'debit_card',
  NET_BANKING: 'netbanking',
  UPI: 'upi',
  WALLET: 'wallet',
  COD: 'cod',
};

/**
 * Payment Gateways
 */
export const PAYMENT_GATEWAYS = {
  STRIPE: 'STRIPE',
  RAZORPAY: 'RAZORPAY',
  PAYPAL: 'PAYPAL',
};

/**
 * Order Status
 * E-commerce order tracking
 */
export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
};

/**
 * Medical Record Types
 */
export const MEDICAL_RECORD_TYPES = {
  PRESCRIPTION: 'PRESCRIPTION',
  LAB_REPORT: 'LAB_REPORT',
  IMAGING: 'IMAGING',
  DIAGNOSIS: 'DIAGNOSIS',
  VACCINATION: 'VACCINATION',
};

/**
 * Notification Types
 */
export const NOTIFICATION_TYPES = {
  APPOINTMENT: 'APPOINTMENT',
  PAYMENT: 'PAYMENT',
  DELIVERY: 'DELIVERY',
  PROMO: 'PROMO',
  SYSTEM: 'SYSTEM',
};

/**
 * Product Categories
 */
export const PRODUCT_CATEGORIES = {
  EYEGLASSES: 'EYEGLASSES',
  CONTACT_LENSES: 'CONTACT_LENSES',
  SUNGLASSES: 'SUNGLASSES',
  MEDICATIONS: 'MEDICATIONS',
  ACCESSORIES: 'ACCESSORIES',
};

/**
 * Gender Options
 */
export const GENDER = {
  MALE: 'male',
  FEMALE: 'female',
  OTHER: 'other',
  PREFER_NOT_TO_SAY: 'prefer_not_to_say',
};

/**
 * Blood Groups
 */
export const BLOOD_GROUPS = {
  A_POSITIVE: 'A+',
  A_NEGATIVE: 'A-',
  B_POSITIVE: 'B+',
  B_NEGATIVE: 'B-',
  AB_POSITIVE: 'AB+',
  AB_NEGATIVE: 'AB-',
  O_POSITIVE: 'O+',
  O_NEGATIVE: 'O-',
};

/**
 * Days of Week
 */
export const DAYS_OF_WEEK = {
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
};

/**
 * File Upload Limits
 */
export const FILE_LIMITS = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'image/jpeg', 'image/png'],
};

/**
 * Pagination Defaults
 */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};

/**
 * Cache TTL (Time To Live) in seconds
 */
export const CACHE_TTL = {
  SHORT: 300, // 5 minutes
  MEDIUM: 1800, // 30 minutes
  LONG: 3600, // 1 hour
  VERY_LONG: 86400, // 24 hours
};

/**
 * HTTP Status Codes
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

/**
 * Error Codes
 */
export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  CONFLICT_ERROR: 'CONFLICT_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  PAYMENT_ERROR: 'PAYMENT_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
};

/**
 * Success Messages
 */
export const SUCCESS_MESSAGES = {
  CREATED: 'Resource created successfully',
  UPDATED: 'Resource updated successfully',
  DELETED: 'Resource deleted successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  REGISTRATION_SUCCESS: 'Registration successful',
  PASSWORD_RESET_SUCCESS: 'Password reset successful',
  EMAIL_SENT: 'Email sent successfully',
  SMS_SENT: 'SMS sent successfully',
};

/**
 * Error Messages
 */
export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Access forbidden',
  NOT_FOUND: 'Resource not found',
  INVALID_CREDENTIALS: 'Invalid credentials',
  INVALID_TOKEN: 'Invalid or expired token',
  USER_EXISTS: 'User already exists',
  VALIDATION_FAILED: 'Validation failed',
  INTERNAL_ERROR: 'Internal server error',
  DATABASE_ERROR: 'Database operation failed',
  PAYMENT_FAILED: 'Payment processing failed',
  EXTERNAL_SERVICE_ERROR: 'External service unavailable',
};

/**
 * Regex Patterns
 */
export const REGEX = {
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  PHONE: /^\+?[1-9]\d{1,14}$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  ALPHANUMERIC: /^[a-zA-Z0-9]+$/,
};

/**
 * Time Slots Duration (in minutes)
 */
export const TIME_SLOT_DURATION = 30;

/**
 * Maximum Appointments Per Slot
 */
export const MAX_APPOINTMENTS_PER_SLOT = 1;

/**
 * Appointment Reminder Times (in hours before appointment)
 */
export const APPOINTMENT_REMINDERS = {
  FIRST: 24, // 24 hours before
  SECOND: 2, // 2 hours before
};

/**
 * Session Expiry (in seconds)
 */
export const SESSION_EXPIRY = 7 * 24 * 60 * 60; // 7 days

/**
 * Rate Limit Constants
 */
export const RATE_LIMITS = {
  GENERAL: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100,
  },
  AUTH: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 5,
  },
  API: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100,
  },
  PASSWORD_RESET: {
    WINDOW_MS: 60 * 60 * 1000, // 1 hour
    MAX_REQUESTS: 3,
  },
  EMAIL_VERIFICATION: {
    WINDOW_MS: 60 * 60 * 1000, // 1 hour
    MAX_REQUESTS: 5,
  },
  UPLOAD: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 20,
  },
  PAYMENT: {
    WINDOW_MS: 60 * 60 * 1000, // 1 hour
    MAX_REQUESTS: 10,
  },
  SEARCH: {
    WINDOW_MS: 60 * 1000, // 1 minute
    MAX_REQUESTS: 60,
  },
};

export default {
  USER_ROLES,
  APPOINTMENT_STATUS,
  APPOINTMENT_TYPES,
  PAYMENT_STATUS,
  PAYMENT_METHODS,
  PAYMENT_GATEWAYS,
  ORDER_STATUS,
  MEDICAL_RECORD_TYPES,
  NOTIFICATION_TYPES,
  PRODUCT_CATEGORIES,
  GENDER,
  BLOOD_GROUPS,
  DAYS_OF_WEEK,
  FILE_LIMITS,
  PAGINATION,
  CACHE_TTL,
  HTTP_STATUS,
  ERROR_CODES,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES,
  REGEX,
  TIME_SLOT_DURATION,
  MAX_APPOINTMENTS_PER_SLOT,
  APPOINTMENT_REMINDERS,
  SESSION_EXPIRY,
  RATE_LIMITS,
};
