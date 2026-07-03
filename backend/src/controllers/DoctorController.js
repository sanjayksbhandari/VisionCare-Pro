/**
 * Doctor Controller
 * Handles HTTP requests for doctor operations
 *
 * @module controllers/DoctorController
 * @author VisionCare Pro Team
 */

import DoctorService from '../services/DoctorService.js';
import { successResponse } from '../utils/response.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  assertDoctorOwnsProfile,
  assertSelfOrStaff,
} from '../utils/accessControl.js';

/**
 * Doctor Controller Class
 */
class DoctorController {
  /**
   * Get doctor by ID
   * @route GET /api/doctors/:doctorId
   * @access Public
   */
  getDoctorById = asyncHandler(async (req, res) => {
    const { doctorId } = req.params;
    const doctor = await DoctorService.getDoctorById(doctorId);

    res.json(successResponse('Doctor retrieved successfully', doctor));
  });

  /**
   * Get doctor by user ID
   * @route GET /api/doctors/user/:userId
   * @access Private
   */
  getDoctorByUserId = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    assertSelfOrStaff(req.user, userId);

    const doctor = await DoctorService.getDoctorByUserId(userId);

    res.json(successResponse('Doctor retrieved successfully', doctor));
  });

  /**
   * Create doctor profile
   * @route POST /api/doctors
   * @access Private
   */
  createProfile = asyncHandler(async (req, res) => {
    const { qualifications, ...doctorData } = req.body;
    const doctor = await DoctorService.createProfile(req.user.id, doctorData, qualifications);

    res.status(201).json(successResponse('Doctor profile created successfully', doctor));
  });

  /**
   * Update doctor profile
   * @route PUT /api/doctors/:doctorId
   * @access Private
   */
  updateProfile = asyncHandler(async (req, res) => {
    const { doctorId } = req.params;
    await assertDoctorOwnsProfile(req.user, doctorId);

    const doctor = await DoctorService.updateProfile(doctorId, req.body);

    res.json(successResponse('Doctor profile updated successfully', doctor));
  });

  /**
   * Search doctors
   * @route GET /api/doctors
   * @access Public
   */
  searchDoctors = asyncHandler(async (req, res) => {
    const { specialization, search, isAvailable, minRating, page, limit, sortBy, sortOrder } =
      req.query;

    const filters = { specialization, search };
    if (isAvailable !== undefined) {
      filters.isAvailable = isAvailable === 'true';
    }
    if (minRating) {
      filters.minRating = parseFloat(minRating);
    }

    const pagination = {
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 10,
      sortBy: sortBy || 'rating',
      sortOrder: sortOrder || 'DESC',
    };

    const result = await DoctorService.searchDoctors(filters, pagination);

    res.json(successResponse('Doctors retrieved successfully', result));
  });

  /**
   * Update doctor availability
   * @route PUT /api/doctors/:doctorId/availability
   * @access Private
   */
  updateAvailability = asyncHandler(async (req, res) => {
    const { doctorId } = req.params;
    await assertDoctorOwnsProfile(req.user, doctorId);

    const { isAvailable } = req.body;
    const doctor = await DoctorService.updateAvailability(doctorId, isAvailable);

    res.json(successResponse('Availability updated successfully', doctor));
  });

  /**
   * Get doctor availability slots
   * @route GET /api/doctors/:doctorId/availability-slots
   * @access Public
   */
  getAvailabilitySlots = asyncHandler(async (req, res) => {
    const { doctorId } = req.params;
    const slots = await DoctorService.getAvailabilitySlots(doctorId);

    res.json(successResponse('Availability slots retrieved successfully', slots));
  });

  /**
   * Set doctor availability slots
   * @route POST /api/doctors/:doctorId/availability-slots
   * @access Private
   */
  setAvailabilitySlots = asyncHandler(async (req, res) => {
    const { doctorId } = req.params;
    await assertDoctorOwnsProfile(req.user, doctorId);

    const { slots } = req.body;
    const createdSlots = await DoctorService.setAvailabilitySlots(doctorId, slots);

    res.json(successResponse('Availability slots updated successfully', createdSlots));
  });

  /**
   * Get doctor appointments
   * @route GET /api/doctors/:doctorId/appointments
   * @access Private
   */
  getAppointments = asyncHandler(async (req, res) => {
    const { doctorId } = req.params;
    await assertDoctorOwnsProfile(req.user, doctorId);

    const { status, startDate, endDate, limit } = req.query;

    const options = {
      status,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    };

    const appointments = await DoctorService.getAppointments(doctorId, options);

    res.json(successResponse('Appointments retrieved successfully', appointments));
  });

  /**
   * Get doctor statistics
   * @route GET /api/doctors/:doctorId/statistics
   * @access Private
   */
  getStatistics = asyncHandler(async (req, res) => {
    const { doctorId } = req.params;
    await assertDoctorOwnsProfile(req.user, doctorId);

    const stats = await DoctorService.getStatistics(doctorId);

    res.json(successResponse('Statistics retrieved successfully', stats));
  });

  /**
   * Get top rated doctors
   * @route GET /api/doctors/top-rated
   * @access Public
   */
  getTopRated = asyncHandler(async (req, res) => {
    const { limit } = req.query;
    const doctors = await DoctorService.getTopRated(limit ? parseInt(limit, 10) : 10);

    res.json(successResponse('Top rated doctors retrieved successfully', doctors));
  });
}

// Export singleton instance
export default new DoctorController();
