/**
 * Patient Controller
 * Handles HTTP requests for patient operations
 *
 * @module controllers/PatientController
 * @author VisionCare Pro Team
 */

import PatientService from '../services/PatientService.js';
import { successResponse } from '../utils/response.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  assertPatientRecordAccess,
  assertPatientUserAccess,
} from '../utils/accessControl.js';

/**
 * Patient Controller Class
 */
class PatientController {
  /**
   * Get patient by ID
   * @route GET /api/patients/:patientId
   * @access Private
   */
  getPatientById = asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    await assertPatientRecordAccess(req.user, patientId);

    const patient = await PatientService.getPatientById(patientId);

    res.json(successResponse('Patient retrieved successfully', patient));
  });

  /**
   * Get patient by user ID
   * @route GET /api/patients/user/:userId
   * @access Private
   */
  getPatientByUserId = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    await assertPatientUserAccess(req.user, userId);

    const patient = await PatientService.getPatientByUserId(userId);

    res.json(successResponse('Patient retrieved successfully', patient));
  });

  /**
   * Create patient profile
   * @route POST /api/patients
   * @access Private
   */
  createProfile = asyncHandler(async (req, res) => {
    const patient = await PatientService.createProfile(req.user.id, req.body);

    res.status(201).json(successResponse('Patient profile created successfully', patient));
  });

  /**
   * Update patient medical information
   * @route PUT /api/patients/:patientId/medical-info
   * @access Private
   */
  updateMedicalInfo = asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    await assertPatientRecordAccess(req.user, patientId);

    const patient = await PatientService.updateMedicalInfo(patientId, req.body);

    res.json(successResponse('Medical information updated successfully', patient));
  });

  /**
   * Get patient medical history
   * @route GET /api/patients/:patientId/medical-history
   * @access Private
   */
  getMedicalHistory = asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    await assertPatientRecordAccess(req.user, patientId);

    const history = await PatientService.getMedicalHistory(patientId);

    res.json(successResponse('Medical history retrieved successfully', history));
  });

  /**
   * Get patient appointments
   * @route GET /api/patients/:patientId/appointments
   * @access Private
   */
  getAppointments = asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    await assertPatientRecordAccess(req.user, patientId);

    const { status, startDate, endDate, limit } = req.query;

    const options = {
      status,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    };

    const appointments = await PatientService.getAppointments(patientId, options);

    res.json(successResponse('Appointments retrieved successfully', appointments));
  });

  /**
   * Get patient orders
   * @route GET /api/patients/:patientId/orders
   * @access Private
   */
  getOrders = asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    await assertPatientRecordAccess(req.user, patientId);

    const { status, limit } = req.query;

    const options = {
      status,
      limit: limit ? parseInt(limit, 10) : undefined,
    };

    const orders = await PatientService.getOrders(patientId, options);

    res.json(successResponse('Orders retrieved successfully', orders));
  });

  /**
   * Get patient statistics
   * @route GET /api/patients/:patientId/statistics
   * @access Private
   */
  getStatistics = asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    await assertPatientRecordAccess(req.user, patientId);

    const stats = await PatientService.getStatistics(patientId);

    res.json(successResponse('Statistics retrieved successfully', stats));
  });
}

// Export singleton instance
export default new PatientController();
