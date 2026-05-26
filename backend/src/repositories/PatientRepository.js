/**
 * Patient Repository
 * Handles database operations for patients
 * 
 * @module repositories/PatientRepository
 * @author VisionCare Pro Team
 */

import BaseRepository from './BaseRepository.js';
import logger from '../utils/logger.js';
import { NotFoundError } from '../utils/errors.js';

/**
 * Patient Repository Class
 */
class PatientRepository extends BaseRepository {
  constructor() {
    super('patients');
  }

  /**
   * Find patient by user ID
   * @param {string} userId - User ID
   * @returns {Promise<Object|null>} Patient object
   */
  async findByUserId(userId) {
    try {
      return await this.findOne({ user_id: userId });
    } catch (error) {
      logger.error('Error finding patient by user ID:', error);
      throw error;
    }
  }

  /**
   * Create patient profile
   * @param {Object} data - Patient data
   * @returns {Promise<Object>} Created patient
   */
  async createProfile(data) {
    try {
      const query = `
        INSERT INTO ${this.tableName}
        (user_id, blood_group, allergies, emergency_contact_name, 
         emergency_contact_phone, emergency_contact_relationship,
         insurance_provider, insurance_policy_number, insurance_expiry_date)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `;

      const values = [
        data.user_id,
        data.blood_group || null,
        data.allergies || [],
        data.emergency_contact_name || null,
        data.emergency_contact_phone || null,
        data.emergency_contact_relationship || null,
        data.insurance_provider || null,
        data.insurance_policy_number || null,
        data.insurance_expiry_date || null,
      ];

      const result = await this.db.query(query, values);
      logger.info('Created patient profile:', { patientId: result.rows[0].id });
      return result.rows[0];
    } catch (error) {
      logger.error('Error creating patient profile:', error);
      throw error;
    }
  }

  /**
   * Get patient with user details
   * @param {string} patientId - Patient ID
   * @returns {Promise<Object>} Patient with user data
   */
  async findByIdWithUser(patientId) {
    try {
      const query = `
        SELECT 
          p.*,
          json_build_object(
            'id', u.id,
            'email', u.email,
            'first_name', u.first_name,
            'last_name', u.last_name,
            'phone', u.phone,
            'date_of_birth', u.date_of_birth,
            'gender', u.gender,
            'avatar_url', u.avatar_url
          ) as user
        FROM ${this.tableName} p
        JOIN users u ON p.user_id = u.id
        WHERE p.id = $1
      `;

      const result = await this.db.query(query, [patientId]);
      
      if (result.rows.length === 0) {
        throw new NotFoundError('Patient not found');
      }

      return result.rows[0];
    } catch (error) {
      logger.error('Error finding patient with user:', error);
      throw error;
    }
  }

  /**
   * Update patient medical information
   * @param {string} patientId - Patient ID
   * @param {Object} data - Update data
   * @returns {Promise<Object>} Updated patient
   */
  async updateMedicalInfo(patientId, data) {
    try {
      const allowedFields = [
        'blood_group',
        'allergies',
        'emergency_contact_name',
        'emergency_contact_phone',
        'emergency_contact_relationship',
        'insurance_provider',
        'insurance_policy_number',
        'insurance_expiry_date',
      ];

      const updateData = {};
      for (const field of allowedFields) {
        if (data[field] !== undefined) {
          updateData[field] = data[field];
        }
      }

      return await this.update(patientId, updateData);
    } catch (error) {
      logger.error('Error updating patient medical info:', error);
      throw error;
    }
  }

  /**
   * Get patient medical history
   * @param {string} patientId - Patient ID
   * @returns {Promise<Object>} Medical history
   */
  async getMedicalHistory(patientId) {
    try {
      const query = `
        SELECT 
          p.allergies,
          p.blood_group,
          json_agg(
            json_build_object(
              'id', pr.id,
              'diagnosis', pr.diagnosis,
              'notes', pr.notes,
              'follow_up_date', pr.follow_up_date,
              'created_at', pr.created_at,
              'doctor', json_build_object(
                'name', u.first_name || ' ' || u.last_name,
                'specialization', d.specialization
              )
            ) ORDER BY pr.created_at DESC
          ) FILTER (WHERE pr.id IS NOT NULL) as prescriptions,
          (
            SELECT json_agg(
              json_build_object(
                'id', mr.id,
                'type', mr.type,
                'title', mr.title,
                'file_url', mr.file_url,
                'created_at', mr.created_at
              ) ORDER BY mr.created_at DESC
            )
            FROM medical_records mr
            WHERE mr.patient_id = p.id
          ) as medical_records
        FROM ${this.tableName} p
        LEFT JOIN prescriptions pr ON p.id = pr.patient_id
        LEFT JOIN doctors d ON pr.doctor_id = d.id
        LEFT JOIN users u ON d.user_id = u.id
        WHERE p.id = $1
        GROUP BY p.id
      `;

      const result = await this.db.query(query, [patientId]);
      
      if (result.rows.length === 0) {
        throw new NotFoundError('Patient not found');
      }

      return result.rows[0];
    } catch (error) {
      logger.error('Error getting patient medical history:', error);
      throw error;
    }
  }

  /**
   * Get patient appointments
   * @param {string} patientId - Patient ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Patient appointments
   */
  async getAppointments(patientId, options = {}) {
    try {
      const { status, limit = 10, offset = 0 } = options;

      let query = `
        SELECT 
          a.*,
          json_build_object(
            'id', d.id,
            'name', u.first_name || ' ' || u.last_name,
            'specialization', d.specialization,
            'consultation_fee', d.consultation_fee,
            'avatar_url', u.avatar_url
          ) as doctor
        FROM appointments a
        JOIN doctors d ON a.doctor_id = d.id
        JOIN users u ON d.user_id = u.id
        WHERE a.patient_id = $1
      `;

      const values = [patientId];
      let paramIndex = 2;

      if (status) {
        query += ` AND a.status = $${paramIndex}`;
        values.push(status);
        paramIndex++;
      }

      query += ` ORDER BY a.appointment_date DESC, a.appointment_time DESC`;
      query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      values.push(limit, offset);

      const result = await this.db.query(query, values);
      return result.rows;
    } catch (error) {
      logger.error('Error getting patient appointments:', error);
      throw error;
    }
  }

  /**
   * Get patient orders
   * @param {string} patientId - Patient ID (via user_id)
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Patient orders
   */
  async getOrders(patientId, options = {}) {
    try {
      const { status, limit = 10, offset = 0 } = options;

      // First get user_id from patient_id
      const patient = await this.findById(patientId);
      if (!patient) {
        throw new NotFoundError('Patient not found');
      }

      let query = `
        SELECT 
          o.*,
          json_agg(
            json_build_object(
              'product_name', p.name,
              'quantity', oi.quantity,
              'price', oi.price,
              'subtotal', oi.subtotal
            )
          ) as items
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        JOIN products p ON oi.product_id = p.id
        WHERE o.user_id = $1
      `;

      const values = [patient.user_id];
      let paramIndex = 2;

      if (status) {
        query += ` AND o.status = $${paramIndex}`;
        values.push(status);
        paramIndex++;
      }

      query += ` GROUP BY o.id`;
      query += ` ORDER BY o.created_at DESC`;
      query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      values.push(limit, offset);

      const result = await this.db.query(query, values);
      return result.rows;
    } catch (error) {
      logger.error('Error getting patient orders:', error);
      throw error;
    }
  }

  /**
   * Get patient statistics
   * @param {string} patientId - Patient ID
   * @returns {Promise<Object>} Patient statistics
   */
  async getStatistics(patientId) {
    try {
      const query = `
        SELECT 
          (SELECT COUNT(*) FROM appointments WHERE patient_id = $1) as total_appointments,
          (SELECT COUNT(*) FROM appointments WHERE patient_id = $1 AND status = 'completed') as completed_appointments,
          (SELECT COUNT(*) FROM appointments WHERE patient_id = $1 AND status = 'cancelled') as cancelled_appointments,
          (SELECT COUNT(*) FROM prescriptions WHERE patient_id = $1) as total_prescriptions,
          (SELECT COUNT(*) FROM medical_records WHERE patient_id = $1) as total_medical_records
      `;

      const result = await this.db.query(query, [patientId]);
      return result.rows[0];
    } catch (error) {
      logger.error('Error getting patient statistics:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new PatientRepository();
