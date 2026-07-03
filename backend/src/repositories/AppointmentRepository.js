/**
 * Appointment Repository
 * Handles database operations for appointments
 * 
 * @module repositories/AppointmentRepository
 * @author VisionCare Pro Team
 */

import BaseRepository from './BaseRepository.js';
import logger from '../utils/logger.js';
import { NotFoundError, ConflictError } from '../utils/errors.js';

/**
 * Appointment Repository Class
 */
class AppointmentRepository extends BaseRepository {
  constructor() {
    super('appointments');
  }

  /**
   * Create appointment with conflict check
   * @param {Object} data - Appointment data
   * @returns {Promise<Object>} Created appointment
   */
  async createAppointment(data) {
    try {
      // Check for conflicts
      const hasConflict = await this.checkConflict(
        data.doctor_id,
        data.appointment_date,
        data.appointment_time
      );

      if (hasConflict) {
        throw new ConflictError('Doctor is not available at this time');
      }

      const query = `
        INSERT INTO ${this.tableName}
        (patient_id, doctor_id, appointment_date, appointment_time, 
         type, status, reason, notes, meeting_link)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `;

      const values = [
        data.patient_id,
        data.doctor_id,
        data.appointment_date,
        data.appointment_time,
        data.type,
        data.status || 'pending',
        data.reason,
        data.notes || null,
        data.meeting_link || null,
      ];

      const result = await this.db.query(query, values);
      logger.info('Created appointment:', { appointmentId: result.rows[0].id });
      return result.rows[0];
    } catch (error) {
      logger.error('Error creating appointment:', error);
      throw error;
    }
  }

  /**
   * Check for appointment conflicts
   * @param {string} doctorId - Doctor ID
   * @param {string} date - Appointment date
   * @param {string} time - Appointment time
   * @param {string} excludeId - Appointment ID to exclude (for updates)
   * @returns {Promise<boolean>} True if conflict exists
   */
  async checkConflict(doctorId, date, time, excludeId = null) {
    try {
      let query = `
        SELECT COUNT(*) 
        FROM ${this.tableName}
        WHERE doctor_id = $1 
          AND appointment_date = $2 
          AND appointment_time = $3
          AND status NOT IN ('cancelled', 'completed')
      `;

      const values = [doctorId, date, time];

      if (excludeId) {
        query += ` AND id != $4`;
        values.push(excludeId);
      }

      const result = await this.db.query(query, values);
      return parseInt(result.rows[0].count) > 0;
    } catch (error) {
      logger.error('Error checking appointment conflict:', error);
      throw error;
    }
  }

  /**
   * Get appointment with full details
   * @param {string} appointmentId - Appointment ID
   * @returns {Promise<Object>} Appointment with patient and doctor details
   */
  async findByIdWithDetails(appointmentId) {
    try {
      const query = `
        SELECT 
          a.*,
          json_build_object(
            'id', p.id,
            'name', pu.first_name || ' ' || pu.last_name,
            'email', pu.email,
            'phone', pu.phone,
            'avatar_url', pu.avatar_url
          ) as patient,
          json_build_object(
            'id', d.id,
            'name', du.first_name || ' ' || du.last_name,
            'specialization', d.specialization,
            'consultation_fee', d.consultation_fee,
            'avatar_url', du.avatar_url
          ) as doctor
        FROM ${this.tableName} a
        JOIN patients p ON a.patient_id = p.id
        JOIN users pu ON p.user_id = pu.id
        JOIN doctors d ON a.doctor_id = d.id
        JOIN users du ON d.user_id = du.id
        WHERE a.id = $1
      `;

      const result = await this.db.query(query, [appointmentId]);
      
      if (result.rows.length === 0) {
        throw new NotFoundError('Appointment not found');
      }

      return result.rows[0];
    } catch (error) {
      logger.error('Error finding appointment with details:', error);
      throw error;
    }
  }

  /**
   * Update appointment status
   * @param {string} appointmentId - Appointment ID
   * @param {string} status - New status
   * @param {Object} additionalData - Additional data (e.g., cancellation reason)
   * @returns {Promise<Object>} Updated appointment
   */
  async updateStatus(appointmentId, status, additionalData = {}) {
    try {
      const updateData = { status };

      if (status === 'cancelled') {
        updateData.cancellation_reason = additionalData.cancellation_reason;
        updateData.cancelled_by = additionalData.cancelled_by;
        updateData.cancelled_at = new Date().toISOString();
      }

      return await this.update(appointmentId, updateData);
    } catch (error) {
      logger.error('Error updating appointment status:', error);
      throw error;
    }
  }

  /**
   * Reschedule appointment
   * @param {string} appointmentId - Appointment ID
   * @param {string} newDate - New appointment date
   * @param {string} newTime - New appointment time
   * @returns {Promise<Object>} Updated appointment
   */
  async reschedule(appointmentId, newDate, newTime) {
    try {
      // Get appointment
      const appointment = await this.findById(appointmentId);
      if (!appointment) {
        throw new NotFoundError('Appointment not found');
      }

      // Check for conflicts
      const hasConflict = await this.checkConflict(
        appointment.doctor_id,
        newDate,
        newTime,
        appointmentId
      );

      if (hasConflict) {
        throw new ConflictError('Doctor is not available at this time');
      }

      return await this.update(appointmentId, {
        appointment_date: newDate,
        appointment_time: newTime,
      });
    } catch (error) {
      logger.error('Error rescheduling appointment:', error);
      throw error;
    }
  }

  /**
   * Get upcoming appointments
   * @param {Object} filters - Filter options
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated appointments
   */
  async getUpcoming(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 10 } = pagination;
      const offset = (page - 1) * limit;

      let whereConditions = [
        `(a.appointment_date > CURRENT_DATE OR 
         (a.appointment_date = CURRENT_DATE AND a.appointment_time > CURRENT_TIME))`,
        `a.status NOT IN ('cancelled', 'completed')`,
      ];

      const values = [];
      let paramIndex = 1;

      if (filters.patient_id) {
        whereConditions.push(`a.patient_id = $${paramIndex}`);
        values.push(filters.patient_id);
        paramIndex++;
      }

      if (filters.doctor_id) {
        whereConditions.push(`a.doctor_id = $${paramIndex}`);
        values.push(filters.doctor_id);
        paramIndex++;
      }

      const whereClause = `WHERE ${whereConditions.join(' AND ')}`;

      const query = `
        SELECT 
          a.*,
          json_build_object(
            'id', p.id,
            'name', pu.first_name || ' ' || pu.last_name,
            'avatar_url', pu.avatar_url
          ) as patient,
          json_build_object(
            'id', d.id,
            'name', du.first_name || ' ' || du.last_name,
            'specialization', d.specialization,
            'avatar_url', du.avatar_url
          ) as doctor
        FROM ${this.tableName} a
        JOIN patients p ON a.patient_id = p.id
        JOIN users pu ON p.user_id = pu.id
        JOIN doctors d ON a.doctor_id = d.id
        JOIN users du ON d.user_id = du.id
        ${whereClause}
        ORDER BY a.appointment_date ASC, a.appointment_time ASC
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

      values.push(limit, offset);

      const countQuery = `
        SELECT COUNT(*)
        FROM ${this.tableName} a
        ${whereClause}
      `;

      const [result, countResult] = await Promise.all([
        this.db.query(query, values),
        this.db.query(countQuery, values.slice(0, -2)),
      ]);

      const totalCount = parseInt(countResult.rows[0].count);

      return {
        data: result.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasMore: page * limit < totalCount,
        },
      };
    } catch (error) {
      logger.error('Error getting upcoming appointments:', error);
      throw error;
    }
  }

  /**
   * Get appointments by date range
   * @param {string} startDate - Start date
   * @param {string} endDate - End date
   * @param {Object} filters - Additional filters
   * @returns {Promise<Array>} Appointments in date range
   */
  async getByDateRange(startDate, endDate, filters = {}) {
    try {
      let whereConditions = [
        `a.appointment_date >= $1`,
        `a.appointment_date <= $2`,
      ];

      const values = [startDate, endDate];
      let paramIndex = 3;

      if (filters.doctor_id) {
        whereConditions.push(`a.doctor_id = $${paramIndex}`);
        values.push(filters.doctor_id);
        paramIndex++;
      }

      if (filters.patient_id) {
        whereConditions.push(`a.patient_id = $${paramIndex}`);
        values.push(filters.patient_id);
        paramIndex++;
      }

      if (filters.status) {
        whereConditions.push(`a.status = $${paramIndex}`);
        values.push(filters.status);
        paramIndex++;
      }

      const query = `
        SELECT 
          a.*,
          json_build_object(
            'name', pu.first_name || ' ' || pu.last_name
          ) as patient,
          json_build_object(
            'name', du.first_name || ' ' || du.last_name,
            'specialization', d.specialization
          ) as doctor
        FROM ${this.tableName} a
        JOIN patients p ON a.patient_id = p.id
        JOIN users pu ON p.user_id = pu.id
        JOIN doctors d ON a.doctor_id = d.id
        JOIN users du ON d.user_id = du.id
        WHERE ${whereConditions.join(' AND ')}
        ORDER BY a.appointment_date ASC, a.appointment_time ASC
      `;

      const result = await this.db.query(query, values);
      return result.rows;
    } catch (error) {
      logger.error('Error getting appointments by date range:', error);
      throw error;
    }
  }

  /**
   * Get appointment statistics
   * @param {Object} filters - Filter options (doctor_id, patient_id, start_date, end_date)
   * @returns {Promise<Object>} Appointment statistics
   */
  async getStatistics(filters = {}) {
    try {
      let whereConditions = [];
      const values = [];
      let paramIndex = 1;

      if (filters.doctor_id) {
        whereConditions.push(`doctor_id = $${paramIndex}`);
        values.push(filters.doctor_id);
        paramIndex++;
      }

      if (filters.patient_id) {
        whereConditions.push(`patient_id = $${paramIndex}`);
        values.push(filters.patient_id);
        paramIndex++;
      }

      if (filters.start_date) {
        whereConditions.push(`appointment_date >= $${paramIndex}`);
        values.push(filters.start_date);
        paramIndex++;
      }

      if (filters.end_date) {
        whereConditions.push(`appointment_date <= $${paramIndex}`);
        values.push(filters.end_date);
        paramIndex++;
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      const query = `
        SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE status = 'pending') as pending,
          COUNT(*) FILTER (WHERE status = 'confirmed') as confirmed,
          COUNT(*) FILTER (WHERE status = 'completed') as completed,
          COUNT(*) FILTER (WHERE status = 'cancelled') as cancelled,
          COUNT(*) FILTER (WHERE status = 'no-show') as no_show,
          COUNT(*) FILTER (WHERE type = 'telemedicine') as telemedicine,
          COUNT(*) FILTER (WHERE type = 'in-person') as in_person
        FROM ${this.tableName}
        ${whereClause}
      `;

      const result = await this.db.query(query, values);
      return result.rows[0];
    } catch (error) {
      logger.error('Error getting appointment statistics:', error);
      throw error;
    }
  }

  /**
   * Check if a doctor has any appointment history with a patient
   * @param {string} doctorUserId - Doctor user ID
   * @param {string} patientId - Patient ID
   * @returns {Promise<boolean>} Whether relation exists
   */
  async hasDoctorPatientRelation(doctorUserId, patientId) {
    try {
      const query = `
        SELECT 1
        FROM ${this.tableName} a
        JOIN doctors d ON a.doctor_id = d.id
        WHERE d.user_id = $1 AND a.patient_id = $2
        LIMIT 1
      `;

      const result = await this.db.query(query, [doctorUserId, patientId]);
      return result.rows.length > 0;
    } catch (error) {
      logger.error('Error checking doctor-patient relation:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new AppointmentRepository();
