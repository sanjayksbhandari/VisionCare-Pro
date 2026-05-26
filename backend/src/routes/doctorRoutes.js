/**
 * Doctor Routes
 * Defines routes for doctor operations
 * 
 * @module routes/doctorRoutes
 * @author VisionCare Pro Team
 */

import express from 'express';
import DoctorController from '../controllers/DoctorController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authentication.js';
import { requireDoctor, requireAdmin, anyOf } from '../middleware/authorization.js';
import { validateBody, validateParams } from '../middleware/validation.js';
import { doctorValidation, commonValidation } from '../utils/validators.js';
import { apiLimiter, searchLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * @route   GET /api/doctors/top-rated
 * @desc    Get top rated doctors
 * @access  Public
 */
router.get('/top-rated', searchLimiter, DoctorController.getTopRated);

/**
 * @route   GET /api/doctors
 * @desc    Search doctors
 * @access  Public
 */
router.get('/', searchLimiter, DoctorController.searchDoctors);

/**
 * @route   POST /api/doctors
 * @desc    Create doctor profile
 * @access  Private (Doctor only)
 */
router.post(
  '/',
  authenticate,
  requireDoctor,
  validateBody(doctorValidation.createProfile),
  DoctorController.createProfile
);

/**
 * @route   GET /api/doctors/user/:userId
 * @desc    Get doctor by user ID
 * @access  Private
 */
router.get(
  '/user/:userId',
  authenticate,
  validateParams(commonValidation.idParam('userId')),
  DoctorController.getDoctorByUserId
);

/**
 * @route   GET /api/doctors/:doctorId
 * @desc    Get doctor by ID
 * @access  Public
 */
router.get(
  '/:doctorId',
  validateParams(commonValidation.idParam('doctorId')),
  DoctorController.getDoctorById
);

/**
 * @route   PUT /api/doctors/:doctorId
 * @desc    Update doctor profile
 * @access  Private (Doctor or Admin)
 */
router.put(
  '/:doctorId',
  authenticate,
  validateParams(commonValidation.idParam('doctorId')),
  validateBody(doctorValidation.updateProfile),
  anyOf(requireDoctor, requireAdmin),
  DoctorController.updateProfile
);

/**
 * @route   PUT /api/doctors/:doctorId/availability
 * @desc    Update doctor availability
 * @access  Private (Doctor or Admin)
 */
router.put(
  '/:doctorId/availability',
  authenticate,
  validateParams(commonValidation.idParam('doctorId')),
  validateBody(doctorValidation.updateAvailability),
  anyOf(requireDoctor, requireAdmin),
  DoctorController.updateAvailability
);

/**
 * @route   GET /api/doctors/:doctorId/availability-slots
 * @desc    Get doctor availability slots
 * @access  Public
 */
router.get(
  '/:doctorId/availability-slots',
  validateParams(commonValidation.idParam('doctorId')),
  DoctorController.getAvailabilitySlots
);

/**
 * @route   POST /api/doctors/:doctorId/availability-slots
 * @desc    Set doctor availability slots
 * @access  Private (Doctor or Admin)
 */
router.post(
  '/:doctorId/availability-slots',
  authenticate,
  validateParams(commonValidation.idParam('doctorId')),
  validateBody(doctorValidation.setAvailabilitySlots),
  anyOf(requireDoctor, requireAdmin),
  DoctorController.setAvailabilitySlots
);

/**
 * @route   GET /api/doctors/:doctorId/appointments
 * @desc    Get doctor appointments
 * @access  Private (Doctor or Admin)
 */
router.get(
  '/:doctorId/appointments',
  authenticate,
  validateParams(commonValidation.idParam('doctorId')),
  anyOf(requireDoctor, requireAdmin),
  apiLimiter,
  DoctorController.getAppointments
);

/**
 * @route   GET /api/doctors/:doctorId/statistics
 * @desc    Get doctor statistics
 * @access  Private (Doctor or Admin)
 */
router.get(
  '/:doctorId/statistics',
  authenticate,
  validateParams(commonValidation.idParam('doctorId')),
  anyOf(requireDoctor, requireAdmin),
  DoctorController.getStatistics
);

export default router;
