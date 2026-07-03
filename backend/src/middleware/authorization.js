/**
 * Authorization Middleware
 * Handles role-based access control (RBAC)
 * 
 * @module middleware/authorization
 * @author VisionCare Pro Team
 */

import { AuthorizationError, AuthenticationError } from '../utils/errors.js';
import { USER_ROLES } from '../utils/constants.js';
import logger from '../utils/logger.js';

/**
 * Check if user has required role(s)
 * 
 * @param {string|string[]} allowedRoles - Single role or array of allowed roles
 * @returns {Function} Express middleware function
 * @throws {AuthenticationError} If user is not authenticated
 * @throws {AuthorizationError} If user doesn't have required role
 * 
 * @example
 * router.get('/admin/users', authorize(USER_ROLES.ADMIN), controller.listUsers);
 * router.get('/appointments', authorize([USER_ROLES.PATIENT, USER_ROLES.DOCTOR]), controller.listAppointments);
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // Check if user is authenticated
    if (!req.user) {
      logger.security('Authorization failed: User not authenticated');
      return next(new AuthenticationError('Authentication required'));
    }

    // Flatten array if roles are passed as array
    const roles = Array.isArray(allowedRoles[0]) ? allowedRoles[0] : allowedRoles;

    // Check if user has required role
    if (!roles.includes(req.user.role)) {
      logger.security(
        `Authorization failed: User ${req.user.email} (${req.user.role}) attempted to access resource requiring ${roles.join(' or ')}`
      );
      return next(
        new AuthorizationError('You do not have permission to access this resource')
      );
    }

    logger.auth(`User ${req.user.email} authorized with role ${req.user.role}`);
    next();
  };
};

/**
 * Check if user is admin
 * Shorthand for authorize(USER_ROLES.ADMIN)
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const requireAdmin = authorize(USER_ROLES.ADMIN);

/**
 * Check if user is patient
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const requirePatient = authorize(USER_ROLES.PATIENT);

/**
 * Check if user is doctor
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const requireDoctor = authorize(USER_ROLES.DOCTOR);

/**
 * Check if user is staff member (admin or staff)
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const requireStaff = authorize([USER_ROLES.ADMIN, USER_ROLES.STAFF]);

/**
 * Check if user is patient or doctor
 * Used for appointment-related routes
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const requirePatientOrDoctor = authorize([USER_ROLES.PATIENT, USER_ROLES.DOCTOR]);

/**
 * Check if user is doctor or admin
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const requireDoctorOrAdmin = authorize([USER_ROLES.DOCTOR, USER_ROLES.ADMIN]);

/**
 * Check if user can access appointment
 * User must be the patient, the assigned doctor, or admin
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const canAccessAppointment = async (req, res, next) => {
  try {
    if (!req.user) {
      return next(new AuthenticationError('Authentication required'));
    }

    // Admin can access all appointments
    if (req.user.role === USER_ROLES.ADMIN) {
      return next();
    }

    // This will be implemented in the controller layer
    // where we'll query the appointment and check if:
    // - req.user.id matches appointment.patientId (for patients)
    // - req.user.id matches appointment.doctorId (for doctors)
    
    // For now, we'll attach a flag to check in controller
    req.checkAppointmentAccess = true;
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Check if user can access patient record
 * User must be the patient themselves, their doctor, or admin
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const canAccessPatientRecord = async (req, res, next) => {
  try {
    if (!req.user) {
      return next(new AuthenticationError('Authentication required'));
    }

    // Admin can access all records
    if (req.user.role === USER_ROLES.ADMIN) {
      return next();
    }

    // Patient can access their own record via user ID route
    if (req.params.userId && req.params.userId === req.user.id) {
      return next();
    }

    const patientId = req.params.patientId || req.params.id;
    if (patientId) {
      req.checkPatientAccess = patientId;
      return next();
    }

    // Doctor access will be checked in controller (based on appointments)
    if (req.user.role === USER_ROLES.DOCTOR) {
      req.checkDoctorPatientRelation = true;
      return next();
    }

    return next(new AuthorizationError('You do not have permission to access this record'));
  } catch (error) {
    next(error);
  }
};

/**
 * Check if user can modify resource
 * User must own the resource or be admin
 * 
 * @param {string} resourceUserIdField - Field name containing user ID (default: 'userId')
 * @returns {Function} Express middleware function
 */
export const canModifyResource = (resourceUserIdField = 'userId') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return next(new AuthenticationError('Authentication required'));
      }

      // Admin can modify anything
      if (req.user.role === USER_ROLES.ADMIN) {
        return next();
      }

      // This check will be performed in controller after fetching resource
      // We'll attach metadata to request for controller to use
      req.canModifyCheck = {
        field: resourceUserIdField,
        userId: req.user.id,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Check if user can access order
 * User must be the order owner or admin
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const canAccessOrder = async (req, res, next) => {
  try {
    if (!req.user) {
      return next(new AuthenticationError('Authentication required'));
    }

    // Admin can access all orders
    if (req.user.role === USER_ROLES.ADMIN) {
      return next();
    }

    // Check will be performed in controller
    req.checkOrderAccess = true;
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Check if user can manage products
 * Only admin and staff can manage products
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const canManageProducts = authorize([USER_ROLES.ADMIN, USER_ROLES.STAFF]);

/**
 * Check if user can manage doctors
 * Only admin can manage doctor accounts
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const canManageDoctors = authorize(USER_ROLES.ADMIN);

/**
 * Check if user can view analytics
 * Admin and staff can view analytics
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const canViewAnalytics = authorize([USER_ROLES.ADMIN, USER_ROLES.STAFF]);

/**
 * Check multiple permissions with OR logic
 * User needs to satisfy at least one permission
 * 
 * @param {Function[]} permissions - Array of permission middleware functions
 * @returns {Function} Express middleware function
 */
export const anyOf = (...permissions) => {
  return async (req, res, next) => {
    let lastError;

    for (const permission of permissions) {
      try {
        // Create a mock next function that throws on error
        await new Promise((resolve, reject) => {
          permission(req, res, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
        
        // If we get here, permission passed
        return next();
      } catch (error) {
        lastError = error;
        // Continue to next permission
      }
    }

    // All permissions failed
    next(lastError || new AuthorizationError('Insufficient permissions'));
  };
};

/**
 * Check multiple permissions with AND logic
 * User needs to satisfy all permissions
 * 
 * @param {Function[]} permissions - Array of permission middleware functions
 * @returns {Function} Express middleware function
 */
export const allOf = (...permissions) => {
  return async (req, res, next) => {
    try {
      for (const permission of permissions) {
        await new Promise((resolve, reject) => {
          permission(req, res, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      }
      
      // All permissions passed
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default {
  authorize,
  requireAdmin,
  requirePatient,
  requireDoctor,
  requireStaff,
  requirePatientOrDoctor,
  requireDoctorOrAdmin,
  canAccessAppointment,
  canAccessPatientRecord,
  canModifyResource,
  canAccessOrder,
  canManageProducts,
  canManageDoctors,
  canViewAnalytics,
  anyOf,
  allOf,
};
