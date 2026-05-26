/**
 * User Service
 * Handles business logic for user operations
 * 
 * @module services/UserService
 * @author VisionCare Pro Team
 */

import UserRepository from '../repositories/UserRepository.js';
import Cache from '../config/cache.js';
import logger from '../utils/logger.js';
import { passwordHelper } from '../utils/helpers.js';
import { NotFoundError, ValidationError, ConflictError } from '../utils/errors.js';
import { CACHE_TTL } from '../utils/constants.js';

/**
 * User Service Class
 */
class UserService {
  /**
   * Get user by ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User object
   */
  async getUserById(userId) {
    try {
      // Check cache first
      const cacheKey = `user:${userId}`;
      const cached = await Cache.get(cacheKey);

      if (cached) {
        logger.info('User retrieved from cache:', { userId });
        return JSON.parse(cached);
      }

      // Get from database
      const user = await UserRepository.findByIdWithRoleData(userId);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      // Remove sensitive data
      delete user.password_hash;

      // Cache result
      await Cache.set(cacheKey, JSON.stringify(user), CACHE_TTL.MEDIUM);

      return user;
    } catch (error) {
      logger.error('Get user error:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   * @param {string} userId - User ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated user
   */
  async updateProfile(userId, updateData) {
    try {
      // Validate user exists
      const existingUser = await UserRepository.findById(userId);
      if (!existingUser) {
        throw new NotFoundError('User not found');
      }

      // If email is being changed, check for conflicts
      if (updateData.email && updateData.email !== existingUser.email) {
        const emailExists = await UserRepository.findByEmail(updateData.email);
        if (emailExists) {
          throw new ConflictError('Email already in use');
        }
      }

      // If phone is being changed, validate format
      if (updateData.phone && !this.validatePhone(updateData.phone)) {
        throw new ValidationError('Invalid phone number format');
      }

      // Update user
      const updatedUser = await UserRepository.updateProfile(userId, updateData);

      // Clear cache
      await Cache.del(`user:${userId}`);

      logger.info('User profile updated:', { userId });

      // Remove sensitive data
      delete updatedUser.password_hash;

      return updatedUser;
    } catch (error) {
      logger.error('Update profile error:', error);
      throw error;
    }
  }

  /**
   * Update user avatar
   * @param {string} userId - User ID
   * @param {string} avatarUrl - Avatar URL
   * @returns {Promise<Object>} Updated user
   */
  async updateAvatar(userId, avatarUrl) {
    try {
      const updatedUser = await UserRepository.update(userId, { avatar_url: avatarUrl });

      // Clear cache
      await Cache.del(`user:${userId}`);

      logger.info('User avatar updated:', { userId });

      delete updatedUser.password_hash;
      return updatedUser;
    } catch (error) {
      logger.error('Update avatar error:', error);
      throw error;
    }
  }

  /**
   * Get all users with filters
   * @param {Object} filters - Filter options
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated users
   */
  async getUsers(filters = {}, pagination = {}) {
    try {
      const { role, search, isActive } = filters;

      const criteria = {};
      if (role) criteria.role = role;
      if (isActive !== undefined) criteria.is_active = isActive;

      let result;

      if (search) {
        result = await UserRepository.search(search, pagination);
      } else {
        result = await UserRepository.findWithPagination(criteria, pagination);
      }

      // Remove sensitive data from all users
      result.data = result.data.map((user) => {
        delete user.password_hash;
        return user;
      });

      return result;
    } catch (error) {
      logger.error('Get users error:', error);
      throw error;
    }
  }

  /**
   * Deactivate user account
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Updated user
   */
  async deactivateUser(userId) {
    try {
      const user = await UserRepository.deactivate(userId);

      // Clear cache
      await Cache.del(`user:${userId}`);

      logger.info('User deactivated:', { userId });

      delete user.password_hash;
      return user;
    } catch (error) {
      logger.error('Deactivate user error:', error);
      throw error;
    }
  }

  /**
   * Reactivate user account
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Updated user
   */
  async reactivateUser(userId) {
    try {
      const user = await UserRepository.reactivate(userId);

      // Clear cache
      await Cache.del(`user:${userId}`);

      logger.info('User reactivated:', { userId });

      delete user.password_hash;
      return user;
    } catch (error) {
      logger.error('Reactivate user error:', error);
      throw error;
    }
  }

  /**
   * Get user statistics
   * @returns {Promise<Object>} User statistics
   */
  async getStatistics() {
    try {
      // Check cache
      const cacheKey = 'user:statistics';
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const stats = await UserRepository.getStatistics();

      // Cache for 5 minutes
      await Cache.set(cacheKey, JSON.stringify(stats), 300);

      return stats;
    } catch (error) {
      logger.error('Get statistics error:', error);
      throw error;
    }
  }

  /**
   * Validate phone number format
   * @param {string} phone - Phone number
   * @returns {boolean} Is valid
   * @private
   */
  validatePhone(phone) {
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return phoneRegex.test(phone);
  }
}

// Export singleton instance
export default new UserService();
