/**
 * Appointment Service
 * Handles business logic for appointment operations
 * 
 * @module services/AppointmentService
 * @author VisionCare Pro Team
 */

import AppointmentRepository from '../repositories/AppointmentRepository.js';
import DoctorRepository from '../repositories/DoctorRepository.js';
import PatientRepository from '../repositories/PatientRepository.js';
import Cache from '../config/cache.js';
import logger from '../utils/logger.js';
import { NotFoundError, ValidationError, ConflictError } from '../utils/errors.js';
import { APPOINTMENT_STATUS } from '../utils/constants.js';

/**
 * Appointment Service Class
 */
class AppointmentService {
  /**
   * Create appointment
   * @param {Object} appointmentData - Appointment data
   * @returns {Promise<Object>} Created appointment
   */
  async createAppointment(appointmentData) {
    try {
      const { patient_id, doctor_id, appointment_date, appointment_time } = appointmentData;

      // Validate patient exists
      const patient = await PatientRepository.findById(patient_id);
      if (!patient) {
        throw new NotFoundError('Patient not found');
      }

      // Validate doctor exists and is available
      const doctor = await DoctorRepository.findById(doctor_id);
      if (!doctor) {
        throw new NotFoundError('Doctor not found');
      }

      if (!doctor.is_available) {
        throw new ValidationError('Doctor is not available for appointments');
      }

      // Check for conflicting appointments
      const hasConflict = await AppointmentRepository.checkConflict(
        doctor_id,
        appointment_date,
        appointment_time
      );

      if (hasConflict) {
        throw new ConflictError('Doctor has a conflicting appointment at this time');
      }

      // Create appointment
      const appointment = await AppointmentRepository.createAppointment({
        ...appointmentData,
        status: APPOINTMENT_STATUS.PENDING,
      });

      logger.info('Appointment created:', { appointmentId: appointment.id, patientId: patient_id, doctorId: doctor_id });

      // Clear relevant caches
      await Promise.all([
        Cache.del(`patient:${patient_id}:appointments`),
        Cache.del(`doctor:${doctor_id}:appointments`),
      ]);

      return appointment;
    } catch (error) {
      logger.error('Create appointment error:', error);
      throw error;
    }
  }

  /**
   * Get appointment by ID
   * @param {string} appointmentId - Appointment ID
   * @returns {Promise<Object>} Appointment with details
   */
  async getAppointmentById(appointmentId) {
    try {
      const appointment = await AppointmentRepository.findByIdWithDetails(appointmentId);

      if (!appointment) {
        throw new NotFoundError('Appointment not found');
      }

      return appointment;
    } catch (error) {
      logger.error('Get appointment error:', error);
      throw error;
    }
  }

  /**
   * Update appointment status
   * @param {string} appointmentId - Appointment ID
   * @param {string} status - New status
   * @param {string} notes - Optional notes
   * @returns {Promise<Object>} Updated appointment
   */
  async updateStatus(appointmentId, status, notes = null) {
    try {
      // Validate status
      const validStatuses = Object.values(APPOINTMENT_STATUS);
      if (!validStatuses.includes(status)) {
        throw new ValidationError('Invalid appointment status');
      }

      // Get appointment
      const appointment = await AppointmentRepository.findById(appointmentId);
      if (!appointment) {
        throw new NotFoundError('Appointment not found');
      }

      // Validate status transition
      this.validateStatusTransition(appointment.status, status);

      const updateData = { status };
      if (notes) {
        updateData.notes = notes;
      }

      const updatedAppointment = await AppointmentRepository.update(appointmentId, updateData);

      logger.info('Appointment status updated:', { appointmentId, oldStatus: appointment.status, newStatus: status });

      // Clear caches
      await Promise.all([
        Cache.del(`patient:${appointment.patient_id}:appointments`),
        Cache.del(`doctor:${appointment.doctor_id}:appointments`),
      ]);

      return updatedAppointment;
    } catch (error) {
      logger.error('Update appointment status error:', error);
      throw error;
    }
  }

  /**
   * Cancel appointment
   * @param {string} appointmentId - Appointment ID
   * @param {string} cancelledBy - User ID who cancelled
   * @param {string} cancellationReason - Reason for cancellation
   * @returns {Promise<Object>} Updated appointment
   */
  async cancelAppointment(appointmentId, cancelledBy, cancellationReason) {
    try {
      const appointment = await AppointmentRepository.findById(appointmentId);

      if (!appointment) {
        throw new NotFoundError('Appointment not found');
      }

      if (appointment.status === APPOINTMENT_STATUS.CANCELLED) {
        throw new ValidationError('Appointment is already cancelled');
      }

      if (appointment.status === APPOINTMENT_STATUS.COMPLETED) {
        throw new ValidationError('Cannot cancel a completed appointment');
      }

      const updatedAppointment = await AppointmentRepository.updateStatus(
        appointmentId,
        APPOINTMENT_STATUS.CANCELLED,
        {
          cancellation_reason: cancellationReason,
          cancelled_by: cancelledBy,
        }
      );

      logger.info('Appointment cancelled:', { appointmentId, cancelledBy, reason: cancellationReason });

      // Clear caches
      await Promise.all([
        Cache.del(`patient:${appointment.patient_id}:appointments`),
        Cache.del(`doctor:${appointment.doctor_id}:appointments`),
      ]);

      return updatedAppointment;
    } catch (error) {
      logger.error('Cancel appointment error:', error);
      throw error;
    }
  }

  /**
   * Reschedule appointment
   * @param {string} appointmentId - Appointment ID
   * @param {Object} newSchedule - New schedule data
   * @returns {Promise<Object>} Updated appointment
   */
  async rescheduleAppointment(appointmentId, newSchedule) {
    try {
      const { appointment_date, appointment_time } = newSchedule;

      const appointment = await AppointmentRepository.findById(appointmentId);

      if (!appointment) {
        throw new NotFoundError('Appointment not found');
      }

      if (appointment.status === APPOINTMENT_STATUS.CANCELLED) {
        throw new ValidationError('Cannot reschedule a cancelled appointment');
      }

      if (appointment.status === APPOINTMENT_STATUS.COMPLETED) {
        throw new ValidationError('Cannot reschedule a completed appointment');
      }

      // Check for conflicts at new time
      const hasConflict = await AppointmentRepository.checkConflict(
        appointment.doctor_id,
        appointment_date,
        appointment_time,
        appointmentId
      );

      if (hasConflict) {
        throw new ConflictError('Doctor has a conflicting appointment at the new time');
      }

      const updatedAppointment = await AppointmentRepository.reschedule(
        appointmentId,
        appointment_date,
        appointment_time
      );

      logger.info('Appointment rescheduled:', { appointmentId, newDate: appointment_date, newTime: appointment_time });

      // Clear caches
      await Promise.all([
        Cache.del(`patient:${appointment.patient_id}:appointments`),
        Cache.del(`doctor:${appointment.doctor_id}:appointments`),
      ]);

      return updatedAppointment;
    } catch (error) {
      logger.error('Reschedule appointment error:', error);
      throw error;
    }
  }

  /**
   * Get upcoming appointments
   * @param {Object} filters - Filter options
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated appointments
   */
  async getUpcomingAppointments(filters = {}, pagination = {}) {
    try {
      const result = await AppointmentRepository.getUpcoming(filters, pagination);
      return result;
    } catch (error) {
      logger.error('Get upcoming appointments error:', error);
      throw error;
    }
  }

  /**
   * Get appointments by date range
   * @param {Object} filters - Filter options
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {Promise<Array>} Appointments
   */
  async getByDateRange(filters, startDate, endDate) {
    try {
      const appointments = await AppointmentRepository.getByDateRange(filters, startDate, endDate);
      return appointments;
    } catch (error) {
      logger.error('Get appointments by date range error:', error);
      throw error;
    }
  }

  /**
   * Get appointment statistics
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} Statistics
   */
  async getStatistics(filters = {}) {
    try {
      const stats = await AppointmentRepository.getStatistics(filters);
      return stats;
    } catch (error) {
      logger.error('Get appointment statistics error:', error);
      throw error;
    }
  }

  /**
   * Validate appointment status transition
   * @param {string} currentStatus - Current status
   * @param {string} newStatus - New status
   * @throws {ValidationError} If transition is invalid
   * @private
   */
  validateStatusTransition(currentStatus, newStatus) {
    const validTransitions = {
      [APPOINTMENT_STATUS.PENDING]: [
        APPOINTMENT_STATUS.CONFIRMED,
        APPOINTMENT_STATUS.CANCELLED,
      ],
      [APPOINTMENT_STATUS.CONFIRMED]: [
        APPOINTMENT_STATUS.COMPLETED,
        APPOINTMENT_STATUS.CANCELLED,
        APPOINTMENT_STATUS.NO_SHOW,
      ],
      [APPOINTMENT_STATUS.COMPLETED]: [],
      [APPOINTMENT_STATUS.CANCELLED]: [],
      [APPOINTMENT_STATUS.NO_SHOW]: [],
    };

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      throw new ValidationError(
        `Invalid status transition from ${currentStatus} to ${newStatus}`
      );
    }
  }
}

// Export singleton instance
export default new AppointmentService();
