/**
 * User Repository
 * Handles database operations for users
 * 
 * @module repositories/UserRepository
 * @author VisionCare Pro Team
 */

import BaseRepository from './BaseRepository.js';
import { NotFoundError, ConflictError } from '../utils/errors.js';
import logger from '../utils/logger.js';

/**
 * User Repository Class
 * Extends BaseRepository with user-specific operations
 */
class UserRepository extends BaseRepository {
  constructor() {
    super('users');
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @param {Object} options - Query options
   * @returns {Promise<Object|null>} User object or null
   */
  async findByEmail(email, options = {}) {
    try {
      return await this.findOne({ email }, options);
    } catch (error) {
      logger.error('Error finding user by email:', error);
      throw error;
    }
  }

  /**
   * Find user with password (for authentication)
   * @param {string} email - User email
   * @returns {Promise<Object|null>} User with password hash
   */
  async findByEmailWithPassword(email) {
    try {
      const query = `
        SELECT id, email, password_hash, role, first_name, last_name, phone,
               is_active, is_email_verified
        FROM ${this.tableName}
        WHERE email = $1
      `;
      const result = await this.db.query(query, [email]);
      return result.rows[0] || null;
    } catch (error) {
      logger.error('Error finding user with password:', error);
      throw error;
    }
  }

  /**
   * Create user with address
   * @param {Object} userData - User data
   * @param {Object} addressData - Address data
   * @returns {Promise<Object>} Created user with address
   */
  async createWithAddress(userData, addressData) {
    return await this.transaction(async (client) => {
      // Create user
      const userQuery = `
        INSERT INTO ${this.tableName} 
        (email, password_hash, role, first_name, last_name, phone, date_of_birth, gender)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, email, role, first_name, last_name, phone, date_of_birth, gender, 
                  created_at, is_active, is_email_verified
      `;

      const userValues = [
        userData.email,
        userData.password_hash,
        userData.role,
        userData.first_name,
        userData.last_name,
        userData.phone,
        userData.date_of_birth,
        userData.gender,
      ];

      const userResult = await client.query(userQuery, userValues);
      const user = userResult.rows[0];

      // Create address if provided
      if (addressData) {
        const addressQuery = `
          INSERT INTO user_addresses 
          (user_id, type, street, city, state, country, zip_code, is_default)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING *
        `;

        const addressValues = [
          user.id,
          addressData.type || 'home',
          addressData.street,
          addressData.city,
          addressData.state,
          addressData.country,
          addressData.zip_code,
          true, // First address is default
        ];

        const addressResult = await client.query(addressQuery, addressValues);
        user.address = addressResult.rows[0];
      }

      logger.info('Created user with address:', { userId: user.id });
      return user;
    });
  }

  /**
   * Update user profile
   * @param {string} userId - User ID
   * @param {Object} data - Update data
   * @returns {Promise<Object>} Updated user
   */
  async updateProfile(userId, data) {
    try {
      const normalizedData = {
        first_name: data.firstName ?? data.first_name,
        last_name: data.lastName ?? data.last_name,
        phone: data.phone,
        date_of_birth: data.dateOfBirth ?? data.date_of_birth,
        gender: data.gender,
        avatar_url: data.avatarUrl ?? data.avatar_url,
      };

      const allowedFields = [
        'first_name',
        'last_name',
        'phone',
        'date_of_birth',
        'gender',
        'avatar_url',
      ];

      const updateData = {};
      for (const field of allowedFields) {
        if (normalizedData[field] !== undefined) {
          updateData[field] = normalizedData[field];
        }
      }

      return await this.update(userId, updateData);
    } catch (error) {
      logger.error('Error updating user profile:', error);
      throw error;
    }
  }

  /**
   * Update user password
   * @param {string} userId - User ID
   * @param {string} passwordHash - New password hash
   * @returns {Promise<Object>} Updated user
   */
  async updatePassword(userId, passwordHash) {
    try {
      return await this.update(userId, { password_hash: passwordHash });
    } catch (error) {
      logger.error('Error updating user password:', error);
      throw error;
    }
  }

  /**
   * Verify user email
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Updated user
   */
  async verifyEmail(userId) {
    try {
      return await this.update(userId, {
        is_email_verified: true,
        email_verified_at: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error verifying user email:', error);
      throw error;
    }
  }

  /**
   * Update last login timestamp
   * @param {string} userId - User ID
   * @returns {Promise<void>}
   */
  async updateLastLogin(userId) {
    try {
      await this.update(
        userId,
        { last_login_at: new Date().toISOString() },
        { returning: 'id' }
      );
    } catch (error) {
      logger.error('Error updating last login:', error);
      throw error;
    }
  }

  /**
   * Get user with role-specific data
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User with role data
   */
  async findByIdWithRoleData(userId) {
    try {
      const query = `
        SELECT 
          u.*,
          CASE
            WHEN p.id IS NOT NULL THEN json_build_object(
              'id', p.id,
              'blood_group', p.blood_group,
              'allergies', p.allergies,
              'emergency_contact_name', p.emergency_contact_name,
              'emergency_contact_phone', p.emergency_contact_phone
            )
            ELSE NULL
          END as patient_data,
          CASE
            WHEN d.id IS NOT NULL THEN json_build_object(
              'id', d.id,
              'specialization', d.specialization,
              'license_number', d.license_number,
              'experience_years', d.experience_years,
              'consultation_fee', d.consultation_fee,
              'rating', d.rating,
              'is_available', d.is_available
            )
            ELSE NULL
          END as doctor_data
        FROM users u
        LEFT JOIN patients p ON u.id = p.user_id
        LEFT JOIN doctors d ON u.id = d.user_id
        WHERE u.id = $1
      `;

      const result = await this.db.query(query, [userId]);
      
      if (result.rows.length === 0) {
        throw new NotFoundError('User not found');
      }

      return result.rows[0];
    } catch (error) {
      logger.error('Error finding user with role data:', error);
      throw error;
    }
  }

  /**
   * Get users by role with pagination
   * @param {string} role - User role
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated users
   */
  async findByRole(role, pagination = {}) {
    try {
      return await this.findWithPagination({ role, is_active: true }, pagination);
    } catch (error) {
      logger.error('Error finding users by role:', error);
      throw error;
    }
  }

  /**
   * Search users by name or email
   * @param {string} searchTerm - Search term
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated search results
   */
  async search(searchTerm, pagination = {}) {
    try {
      const { page = 1, limit = 10 } = pagination;
      const offset = (page - 1) * limit;

      const query = `
        SELECT id, email, first_name, last_name, role, avatar_url, 
               is_active, created_at
        FROM ${this.tableName}
        WHERE (
          first_name ILIKE $1 OR 
          last_name ILIKE $1 OR 
          email ILIKE $1
        )
        AND is_active = true
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;

      const countQuery = `
        SELECT COUNT(*) 
        FROM ${this.tableName}
        WHERE (
          first_name ILIKE $1 OR 
          last_name ILIKE $1 OR 
          email ILIKE $1
        )
        AND is_active = true
      `;

      const searchPattern = `%${searchTerm}%`;
      const [result, countResult] = await Promise.all([
        this.db.query(query, [searchPattern, limit, offset]),
        this.db.query(countQuery, [searchPattern]),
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
      logger.error('Error searching users:', error);
      throw error;
    }
  }

  /**
   * Deactivate user account
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Updated user
   */
  async deactivate(userId) {
    try {
      return await this.update(userId, { is_active: false });
    } catch (error) {
      logger.error('Error deactivating user:', error);
      throw error;
    }
  }

  /**
   * Reactivate user account
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Updated user
   */
  async reactivate(userId) {
    try {
      return await this.update(userId, { is_active: true });
    } catch (error) {
      logger.error('Error reactivating user:', error);
      throw error;
    }
  }

  /**
   * Get user statistics
   * @returns {Promise<Object>} User statistics
   */
  async getStatistics() {
    try {
      const query = `
        SELECT 
          COUNT(*) as total_users,
          COUNT(*) FILTER (WHERE role = 'patient') as total_patients,
          COUNT(*) FILTER (WHERE role = 'doctor') as total_doctors,
          COUNT(*) FILTER (WHERE role = 'admin') as total_admins,
          COUNT(*) FILTER (WHERE is_active = true) as active_users,
          COUNT(*) FILTER (WHERE is_email_verified = true) as verified_users,
          COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE - INTERVAL '30 days') as new_users_last_month
        FROM ${this.tableName}
      `;

      const result = await this.db.query(query);
      return result.rows[0];
    } catch (error) {
      logger.error('Error getting user statistics:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new UserRepository();
