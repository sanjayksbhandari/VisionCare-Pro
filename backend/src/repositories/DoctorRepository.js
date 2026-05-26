/**
 * Doctor Repository
 * Handles database operations for doctors
 * 
 * @module repositories/DoctorRepository
 * @author VisionCare Pro Team
 */

import BaseRepository from './BaseRepository.js';
import logger from '../utils/logger.js';
import { NotFoundError } from '../utils/errors.js';

/**
 * Doctor Repository Class
 */
class DoctorRepository extends BaseRepository {
  constructor() {
    super('doctors');
  }

  /**
   * Find doctor by user ID
   * @param {string} userId - User ID
   * @returns {Promise<Object|null>} Doctor object
   */
  async findByUserId(userId) {
    try {
      return await this.findOne({ user_id: userId });
    } catch (error) {
      logger.error('Error finding doctor by user ID:', error);
      throw error;
    }
  }

  /**
   * Create doctor profile with qualifications
   * @param {Object} doctorData - Doctor data
   * @param {Array} qualifications - Doctor qualifications
   * @returns {Promise<Object>} Created doctor with qualifications
   */
  async createWithQualifications(doctorData, qualifications) {
    return await this.transaction(async (client) => {
      // Create doctor profile
      const doctorQuery = `
        INSERT INTO ${this.tableName}
        (user_id, specialization, license_number, experience_years, 
         consultation_fee, bio, languages, is_available)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `;

      const doctorValues = [
        doctorData.user_id,
        doctorData.specialization,
        doctorData.license_number,
        doctorData.experience_years,
        doctorData.consultation_fee,
        doctorData.bio || null,
        doctorData.languages || [],
        doctorData.is_available !== undefined ? doctorData.is_available : true,
      ];

      const doctorResult = await client.query(doctorQuery, doctorValues);
      const doctor = doctorResult.rows[0];

      // Insert qualifications
      if (qualifications && qualifications.length > 0) {
        const qualificationValues = [];
        const qualificationPlaceholders = [];

        qualifications.forEach((qual, index) => {
          const offset = index * 4;
          qualificationPlaceholders.push(
            `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4})`
          );
          qualificationValues.push(
            doctor.id,
            qual.degree,
            qual.institution,
            qual.year
          );
        });

        const qualificationQuery = `
          INSERT INTO doctor_qualifications
          (doctor_id, degree, institution, year)
          VALUES ${qualificationPlaceholders.join(', ')}
          RETURNING *
        `;

        const qualResult = await client.query(qualificationQuery, qualificationValues);
        doctor.qualifications = qualResult.rows;
      }

      logger.info('Created doctor profile with qualifications:', { doctorId: doctor.id });
      return doctor;
    });
  }

  /**
   * Get doctor with user and qualifications
   * @param {string} doctorId - Doctor ID
   * @returns {Promise<Object>} Doctor with complete data
   */
  async findByIdWithDetails(doctorId) {
    try {
      const query = `
        SELECT 
          d.*,
          json_build_object(
            'id', u.id,
            'email', u.email,
            'first_name', u.first_name,
            'last_name', u.last_name,
            'phone', u.phone,
            'avatar_url', u.avatar_url
          ) as user,
          json_agg(
            json_build_object(
              'id', dq.id,
              'degree', dq.degree,
              'institution', dq.institution,
              'year', dq.year
            ) ORDER BY dq.year DESC
          ) FILTER (WHERE dq.id IS NOT NULL) as qualifications
        FROM ${this.tableName} d
        JOIN users u ON d.user_id = u.id
        LEFT JOIN doctor_qualifications dq ON d.id = dq.doctor_id
        WHERE d.id = $1
        GROUP BY d.id, u.id
      `;

      const result = await this.db.query(query, [doctorId]);
      
      if (result.rows.length === 0) {
        throw new NotFoundError('Doctor not found');
      }

      return result.rows[0];
    } catch (error) {
      logger.error('Error finding doctor with details:', error);
      throw error;
    }
  }

  /**
   * Search doctors with filters
   * @param {Object} filters - Search filters
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated doctors
   */
  async searchDoctors(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 10 } = pagination;
      const offset = (page - 1) * limit;

      let whereConditions = ['d.is_available = true'];
      const values = [];
      let paramIndex = 1;

      if (filters.specialization) {
        whereConditions.push(`d.specialization ILIKE $${paramIndex}`);
        values.push(`%${filters.specialization}%`);
        paramIndex++;
      }

      if (filters.minFee !== undefined) {
        whereConditions.push(`d.consultation_fee >= $${paramIndex}`);
        values.push(filters.minFee);
        paramIndex++;
      }

      if (filters.maxFee !== undefined) {
        whereConditions.push(`d.consultation_fee <= $${paramIndex}`);
        values.push(filters.maxFee);
        paramIndex++;
      }

      if (filters.search) {
        whereConditions.push(
          `(u.first_name ILIKE $${paramIndex} OR u.last_name ILIKE $${paramIndex})`
        );
        values.push(`%${filters.search}%`);
        paramIndex++;
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      const query = `
        SELECT 
          d.*,
          json_build_object(
            'id', u.id,
            'first_name', u.first_name,
            'last_name', u.last_name,
            'avatar_url', u.avatar_url
          ) as user
        FROM ${this.tableName} d
        JOIN users u ON d.user_id = u.id
        ${whereClause}
        ORDER BY d.rating DESC, d.total_reviews DESC
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

      values.push(limit, offset);

      const countQuery = `
        SELECT COUNT(*)
        FROM ${this.tableName} d
        JOIN users u ON d.user_id = u.id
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
      logger.error('Error searching doctors:', error);
      throw error;
    }
  }

  /**
   * Update doctor availability
   * @param {string} doctorId - Doctor ID
   * @param {boolean} isAvailable - Availability status
   * @returns {Promise<Object>} Updated doctor
   */
  async updateAvailability(doctorId, isAvailable) {
    try {
      return await this.update(doctorId, { is_available: isAvailable });
    } catch (error) {
      logger.error('Error updating doctor availability:', error);
      throw error;
    }
  }

  /**
   * Get doctor availability slots
   * @param {string} doctorId - Doctor ID
   * @returns {Promise<Array>} Availability slots
   */
  async getAvailabilitySlots(doctorId) {
    try {
      const query = `
        SELECT *
        FROM doctor_availability
        WHERE doctor_id = $1 AND is_active = true
        ORDER BY day_of_week, start_time
      `;

      const result = await this.db.query(query, [doctorId]);
      return result.rows;
    } catch (error) {
      logger.error('Error getting doctor availability:', error);
      throw error;
    }
  }

  /**
   * Set doctor availability slots
   * @param {string} doctorId - Doctor ID
   * @param {Array} slots - Availability slots
   * @returns {Promise<Array>} Created slots
   */
  async setAvailabilitySlots(doctorId, slots) {
    return await this.transaction(async (client) => {
      // Delete existing slots
      await client.query('DELETE FROM doctor_availability WHERE doctor_id = $1', [doctorId]);

      if (slots && slots.length > 0) {
        const values = [];
        const placeholders = [];

        slots.forEach((slot, index) => {
          const offset = index * 4;
          placeholders.push(
            `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4})`
          );
          values.push(doctorId, slot.day_of_week, slot.start_time, slot.end_time);
        });

        const query = `
          INSERT INTO doctor_availability
          (doctor_id, day_of_week, start_time, end_time)
          VALUES ${placeholders.join(', ')}
          RETURNING *
        `;

        const result = await client.query(query, values);
        return result.rows;
      }

      return [];
    });
  }

  /**
   * Get doctor appointments
   * @param {string} doctorId - Doctor ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Doctor appointments
   */
  async getAppointments(doctorId, options = {}) {
    try {
      const { status, startDate, endDate, limit = 20, offset = 0 } = options;

      let whereConditions = ['a.doctor_id = $1'];
      const values = [doctorId];
      let paramIndex = 2;

      if (status) {
        whereConditions.push(`a.status = $${paramIndex}`);
        values.push(status);
        paramIndex++;
      }

      if (startDate) {
        whereConditions.push(`a.appointment_date >= $${paramIndex}`);
        values.push(startDate);
        paramIndex++;
      }

      if (endDate) {
        whereConditions.push(`a.appointment_date <= $${paramIndex}`);
        values.push(endDate);
        paramIndex++;
      }

      const query = `
        SELECT 
          a.*,
          json_build_object(
            'id', p.id,
            'name', u.first_name || ' ' || u.last_name,
            'phone', u.phone,
            'avatar_url', u.avatar_url
          ) as patient
        FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        JOIN users u ON p.user_id = u.id
        WHERE ${whereConditions.join(' AND ')}
        ORDER BY a.appointment_date ASC, a.appointment_time ASC
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

      values.push(limit, offset);

      const result = await this.db.query(query, values);
      return result.rows;
    } catch (error) {
      logger.error('Error getting doctor appointments:', error);
      throw error;
    }
  }

  /**
   * Update doctor rating
   * @param {string} doctorId - Doctor ID
   * @param {number} newRating - New rating
   * @param {number} newReviewCount - New review count
   * @returns {Promise<Object>} Updated doctor
   */
  async updateRating(doctorId, newRating, newReviewCount) {
    try {
      return await this.update(doctorId, {
        rating: newRating,
        total_reviews: newReviewCount,
      });
    } catch (error) {
      logger.error('Error updating doctor rating:', error);
      throw error;
    }
  }

  /**
   * Get doctor statistics
   * @param {string} doctorId - Doctor ID
   * @returns {Promise<Object>} Doctor statistics
   */
  async getStatistics(doctorId) {
    try {
      const query = `
        SELECT 
          (SELECT COUNT(*) FROM appointments WHERE doctor_id = $1) as total_appointments,
          (SELECT COUNT(*) FROM appointments WHERE doctor_id = $1 AND status = 'completed') as completed_appointments,
          (SELECT COUNT(*) FROM appointments WHERE doctor_id = $1 AND status = 'cancelled') as cancelled_appointments,
          (SELECT COUNT(*) FROM prescriptions WHERE doctor_id = $1) as total_prescriptions,
          (SELECT AVG(rating) FROM reviews WHERE entity_type = 'doctor' AND entity_id = $1) as average_rating,
          (SELECT COUNT(*) FROM reviews WHERE entity_type = 'doctor' AND entity_id = $1) as total_reviews
      `;

      const result = await this.db.query(query, [doctorId]);
      return result.rows[0];
    } catch (error) {
      logger.error('Error getting doctor statistics:', error);
      throw error;
    }
  }

  /**
   * Get top rated doctors
   * @param {number} limit - Number of doctors to return
   * @returns {Promise<Array>} Top rated doctors
   */
  async getTopRated(limit = 10) {
    try {
      const query = `
        SELECT 
          d.*,
          json_build_object(
            'first_name', u.first_name,
            'last_name', u.last_name,
            'avatar_url', u.avatar_url
          ) as user
        FROM ${this.tableName} d
        JOIN users u ON d.user_id = u.id
        WHERE d.is_available = true AND d.total_reviews > 0
        ORDER BY d.rating DESC, d.total_reviews DESC
        LIMIT $1
      `;

      const result = await this.db.query(query, [limit]);
      return result.rows;
    } catch (error) {
      logger.error('Error getting top rated doctors:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new DoctorRepository();
