/**
 * Appointment Controller
 * Handles HTTP requests for appointment operations
 *
 * @module controllers/AppointmentController
 * @author VisionCare Pro Team
 */

import AppointmentService from '../services/AppointmentService.js';
import { successResponse } from '../utils/response.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  assertAppointmentAccess,
  assertCanUpdateAppointmentStatus,
  assertPatientBookingAccess,
  buildScopedAppointmentFilters,
  buildScopedStatisticsFilters,
} from '../utils/accessControl.js';

/**
 * Appointment Controller Class
 */
class AppointmentController {
  /**
   * Create appointment
   * @route POST /api/appointments
   * @access Private
   */
  createAppointment = asyncHandler(async (req, res) => {
    await assertPatientBookingAccess(req.user, req.body.patient_id);

    const appointment = await AppointmentService.createAppointment(req.body);

    res.status(201).json(successResponse('Appointment created successfully', appointment));
  });

  /**
   * Get appointment by ID
   * @route GET /api/appointments/:appointmentId
   * @access Private
   */
  getAppointmentById = asyncHandler(async (req, res) => {
    const { appointmentId } = req.params;
    const appointment = await AppointmentService.getAppointmentById(appointmentId);
    await assertAppointmentAccess(req.user, appointment);

    res.json(successResponse('Appointment retrieved successfully', appointment));
  });

  /**
   * Update appointment status
   * @route PUT /api/appointments/:appointmentId/status
   * @access Private
   */
  updateStatus = asyncHandler(async (req, res) => {
    const { appointmentId } = req.params;
    const { status, notes } = req.body;
    const appointment = await AppointmentService.getAppointmentById(appointmentId);
    await assertCanUpdateAppointmentStatus(req.user, appointment);

    const updatedAppointment = await AppointmentService.updateStatus(appointmentId, status, notes);

    res.json(successResponse('Appointment status updated successfully', updatedAppointment));
  });

  /**
   * Cancel appointment
   * @route POST /api/appointments/:appointmentId/cancel
   * @access Private
   */
  cancelAppointment = asyncHandler(async (req, res) => {
    const { appointmentId } = req.params;
    const { cancellationReason } = req.body;
    const appointment = await AppointmentService.getAppointmentById(appointmentId);
    await assertAppointmentAccess(req.user, appointment);

    const updatedAppointment = await AppointmentService.cancelAppointment(
      appointmentId,
      req.user.id,
      cancellationReason
    );

    res.json(successResponse('Appointment cancelled successfully', updatedAppointment));
  });

  /**
   * Reschedule appointment
   * @route PUT /api/appointments/:appointmentId/reschedule
   * @access Private
   */
  rescheduleAppointment = asyncHandler(async (req, res) => {
    const { appointmentId } = req.params;
    const appointment = await AppointmentService.getAppointmentById(appointmentId);
    await assertAppointmentAccess(req.user, appointment);

    const updatedAppointment = await AppointmentService.rescheduleAppointment(
      appointmentId,
      req.body
    );

    res.json(successResponse('Appointment rescheduled successfully', updatedAppointment));
  });

  /**
   * Get upcoming appointments
   * @route GET /api/appointments/upcoming
   * @access Private
   */
  getUpcomingAppointments = asyncHandler(async (req, res) => {
    const { page, limit, sortBy, sortOrder } = req.query;
    const filters = await buildScopedAppointmentFilters(req.user, req.query);

    const pagination = {
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 10,
      sortBy: sortBy || 'appointment_date',
      sortOrder: sortOrder || 'ASC',
    };

    const result = await AppointmentService.getUpcomingAppointments(filters, pagination);

    res.json(successResponse('Upcoming appointments retrieved successfully', result));
  });

  /**
   * Get appointments by date range
   * @route GET /api/appointments/range
   * @access Private
   */
  getByDateRange = asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;
    const filters = await buildScopedAppointmentFilters(req.user, req.query);

    const appointments = await AppointmentService.getByDateRange(
      filters,
      new Date(startDate),
      new Date(endDate)
    );

    res.json(successResponse('Appointments retrieved successfully', appointments));
  });

  /**
   * Get appointment statistics
   * @route GET /api/appointments/statistics
   * @access Private (Admin/Doctor)
   */
  getStatistics = asyncHandler(async (req, res) => {
    const filters = await buildScopedStatisticsFilters(req.user, req.query);
    const stats = await AppointmentService.getStatistics(filters);

    res.json(successResponse('Statistics retrieved successfully', stats));
  });
}

// Export singleton instance
export default new AppointmentController();
