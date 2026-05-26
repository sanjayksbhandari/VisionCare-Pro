/**
 * Patient Routes
 * Defines routes for patient operations
 * 
 * @module routes/patientRoutes
 * @author VisionCare Pro Team
 */

import express from 'express';
import PatientController from '../controllers/PatientController.js';
import { authenticate } from '../middleware/authentication.js';
import { requirePatient, canAccessPatientRecord } from '../middleware/authorization.js';
import { validateBody, validateParams } from '../middleware/validation.js';
import { patientValidation, commonValidation } from '../utils/validators.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * @route   POST /api/patients
 * @desc    Create patient profile
 * @access  Private (Patient only)
 */
router.post(
  '/',
  authenticate,
  requirePatient,
  validateBody(patientValidation.createProfile),
  PatientController.createProfile
);

/**
 * @route   GET /api/patients/user/:userId
 * @desc    Get patient by user ID
 * @access  Private
 */
router.get(
  '/user/:userId',
  authenticate,
  validateParams(commonValidation.idParam('userId')),
  PatientController.getPatientByUserId
);

/**
 * @route   GET /api/patients/:patientId
 * @desc    Get patient by ID
 * @access  Private
 */
router.get(
  '/:patientId',
  authenticate,
  validateParams(commonValidation.idParam('patientId')),
  canAccessPatientRecord,
  PatientController.getPatientById
);

/**
 * @route   PUT /api/patients/:patientId/medical-info
 * @desc    Update patient medical information
 * @access  Private
 */
router.put(
  '/:patientId/medical-info',
  authenticate,
  validateParams(commonValidation.idParam('patientId')),
  validateBody(patientValidation.updateMedicalInfo),
  canAccessPatientRecord,
  PatientController.updateMedicalInfo
);

/**
 * @route   GET /api/patients/:patientId/medical-history
 * @desc    Get patient medical history
 * @access  Private
 */
router.get(
  '/:patientId/medical-history',
  authenticate,
  validateParams(commonValidation.idParam('patientId')),
  canAccessPatientRecord,
  PatientController.getMedicalHistory
);

/**
 * @route   GET /api/patients/:patientId/appointments
 * @desc    Get patient appointments
 * @access  Private
 */
router.get(
  '/:patientId/appointments',
  authenticate,
  validateParams(commonValidation.idParam('patientId')),
  canAccessPatientRecord,
  apiLimiter,
  PatientController.getAppointments
);

/**
 * @route   GET /api/patients/:patientId/orders
 * @desc    Get patient orders
 * @access  Private
 */
router.get(
  '/:patientId/orders',
  authenticate,
  validateParams(commonValidation.idParam('patientId')),
  canAccessPatientRecord,
  apiLimiter,
  PatientController.getOrders
);

/**
 * @route   GET /api/patients/:patientId/statistics
 * @desc    Get patient statistics
 * @access  Private
 */
router.get(
  '/:patientId/statistics',
  authenticate,
  validateParams(commonValidation.idParam('patientId')),
  canAccessPatientRecord,
  PatientController.getStatistics
);

export default router;
