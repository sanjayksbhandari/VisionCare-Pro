/**
 * Appointment Routes
 * Defines routes for appointment operations
 * 
 * @module routes/appointmentRoutes
 * @author VisionCare Pro Team
 */

import express from 'express';
import AppointmentController from '../controllers/AppointmentController.js';
import { authenticate } from '../middleware/authentication.js';
import { canAccessAppointment, requireAdmin, anyOf } from '../middleware/authorization.js';
import { validateBody, validateParams } from '../middleware/validation.js';
import { appointmentValidation, commonValidation } from '../utils/validators.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * @route   GET /api/appointments/statistics
 * @desc    Get appointment statistics
 * @access  Private (Admin/Doctor)
 */
router.get('/statistics', authenticate, apiLimiter, AppointmentController.getStatistics);

/**
 * @route   GET /api/appointments/upcoming
 * @desc    Get upcoming appointments
 * @access  Private
 */
router.get('/upcoming', authenticate, apiLimiter, AppointmentController.getUpcomingAppointments);

/**
 * @route   GET /api/appointments/range
 * @desc    Get appointments by date range
 * @access  Private
 */
router.get('/range', authenticate, apiLimiter, AppointmentController.getByDateRange);

/**
 * @route   POST /api/appointments
 * @desc    Create appointment
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  validateBody(appointmentValidation.createAppointment),
  AppointmentController.createAppointment
);

/**
 * @route   GET /api/appointments/:appointmentId
 * @desc    Get appointment by ID
 * @access  Private
 */
router.get(
  '/:appointmentId',
  authenticate,
  validateParams(commonValidation.idParam('appointmentId')),
  canAccessAppointment,
  AppointmentController.getAppointmentById
);

/**
 * @route   PUT /api/appointments/:appointmentId/status
 * @desc    Update appointment status
 * @access  Private (Doctor/Admin)
 */
router.put(
  '/:appointmentId/status',
  authenticate,
  validateParams(commonValidation.idParam('appointmentId')),
  validateBody(appointmentValidation.updateStatus),
  canAccessAppointment,
  AppointmentController.updateStatus
);

/**
 * @route   POST /api/appointments/:appointmentId/cancel
 * @desc    Cancel appointment
 * @access  Private
 */
router.post(
  '/:appointmentId/cancel',
  authenticate,
  validateParams(commonValidation.idParam('appointmentId')),
  validateBody(appointmentValidation.cancelAppointment),
  canAccessAppointment,
  AppointmentController.cancelAppointment
);

/**
 * @route   PUT /api/appointments/:appointmentId/reschedule
 * @desc    Reschedule appointment
 * @access  Private
 */
router.put(
  '/:appointmentId/reschedule',
  authenticate,
  validateParams(commonValidation.idParam('appointmentId')),
  validateBody(appointmentValidation.rescheduleAppointment),
  canAccessAppointment,
  AppointmentController.rescheduleAppointment
);

export default router;
