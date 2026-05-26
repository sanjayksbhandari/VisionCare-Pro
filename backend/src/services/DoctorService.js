/**
 * Doctor Service
 * Handles business logic for doctor operations
 * 
 * @module services/DoctorService
 * @author VisionCare Pro Team
 */

import DoctorRepository from '../repositories/DoctorRepository.js';
import UserRepository from '../repositories/UserRepository.js';
import Cache from '../config/cache.js';
import logger from '../utils/logger.js';
import { NotFoundError, ConflictError, ValidationError } from '../utils/errors.js';
import { CACHE_TTL } from '../utils/constants.js';

/**
 * Doctor Service Class
 */
class DoctorService {
  /**
   * Get doctor by ID
   * @param {string} doctorId - Doctor ID
   * @returns {Promise<Object>} Doctor with details
   */
  async getDoctorById(doctorId) {
    try {
      const cacheKey = `doctor:${doctorId}`;
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const doctor = await DoctorRepository.findByIdWithDetails(doctorId);

      if (!doctor) {
        throw new NotFoundError('Doctor not found');
      }

      await Cache.set(cacheKey, JSON.stringify(doctor), CACHE_TTL.MEDIUM);

      return doctor;
    } catch (error) {
      logger.error('Get doctor error:', error);
      throw error;
    }
  }

  /**
   * Get doctor by user ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Doctor object
   */
  async getDoctorByUserId(userId) {
    try {
      const doctor = await DoctorRepository.findByUserId(userId);

      if (!doctor) {
        throw new NotFoundError('Doctor profile not found');
      }

      return doctor;
    } catch (error) {
      logger.error('Get doctor by user ID error:', error);
      throw error;
    }
  }

  /**
   * Create doctor profile
   * @param {string} userId - User ID
   * @param {Object} doctorData - Doctor data
   * @param {Array} qualifications - Doctor qualifications
   * @returns {Promise<Object>} Created doctor
   */
  async createProfile(userId, doctorData, qualifications) {
    try {
      // Check if user exists and is a doctor
      const user = await UserRepository.findById(userId);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      if (user.role !== 'doctor') {
        throw new ConflictError('User is not a doctor');
      }

      // Check if profile already exists
      const existingProfile = await DoctorRepository.findByUserId(userId);

      if (existingProfile) {
        throw new ConflictError('Doctor profile already exists');
      }

      // Validate qualifications
      if (!qualifications || qualifications.length === 0) {
        throw new ValidationError('At least one qualification is required');
      }

      const doctor = await DoctorRepository.createWithQualifications(
        {
          user_id: userId,
          ...doctorData,
        },
        qualifications
      );

      logger.info('Doctor profile created:', { doctorId: doctor.id, userId });

      return doctor;
    } catch (error) {
      logger.error('Create doctor profile error:', error);
      throw error;
    }
  }

  /**
   * Update doctor profile
   * @param {string} doctorId - Doctor ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated doctor
   */
  async updateProfile(doctorId, updateData) {
    try {
      const doctor = await DoctorRepository.update(doctorId, updateData);

      // Clear cache
      await Cache.del(`doctor:${doctorId}`);

      logger.info('Doctor profile updated:', { doctorId });

      return doctor;
    } catch (error) {
      logger.error('Update doctor profile error:', error);
      throw error;
    }
  }

  /**
   * Search doctors
   * @param {Object} filters - Search filters
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated doctors
   */
  async searchDoctors(filters = {}, pagination = {}) {
    try {
      const result = await DoctorRepository.searchDoctors(filters, pagination);
      return result;
    } catch (error) {
      logger.error('Search doctors error:', error);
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
      const doctor = await DoctorRepository.updateAvailability(doctorId, isAvailable);

      // Clear cache
      await Cache.del(`doctor:${doctorId}`);

      logger.info('Doctor availability updated:', { doctorId, isAvailable });

      return doctor;
    } catch (error) {
      logger.error('Update availability error:', error);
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
      const cacheKey = `doctor:${doctorId}:availability`;
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const slots = await DoctorRepository.getAvailabilitySlots(doctorId);

      await Cache.set(cacheKey, JSON.stringify(slots), CACHE_TTL.MEDIUM);

      return slots;
    } catch (error) {
      logger.error('Get availability slots error:', error);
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
    try {
      // Validate slots
      if (!Array.isArray(slots)) {
        throw new ValidationError('Slots must be an array');
      }

      for (const slot of slots) {
        if (!slot.day_of_week || slot.start_time === undefined || slot.end_time === undefined) {
          throw new ValidationError('Invalid slot format');
        }

        if (slot.day_of_week < 0 || slot.day_of_week > 6) {
          throw new ValidationError('day_of_week must be between 0 and 6');
        }
      }

      const createdSlots = await DoctorRepository.setAvailabilitySlots(doctorId, slots);

      // Clear cache
      await Cache.del(`doctor:${doctorId}:availability`);

      logger.info('Doctor availability slots updated:', { doctorId, slotCount: slots.length });

      return createdSlots;
    } catch (error) {
      logger.error('Set availability slots error:', error);
      throw error;
    }
  }

  /**
   * Get doctor appointments
   * @param {string} doctorId - Doctor ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Appointments
   */
  async getAppointments(doctorId, options = {}) {
    try {
      const appointments = await DoctorRepository.getAppointments(doctorId, options);
      return appointments;
    } catch (error) {
      logger.error('Get doctor appointments error:', error);
      throw error;
    }
  }

  /**
   * Get doctor statistics
   * @param {string} doctorId - Doctor ID
   * @returns {Promise<Object>} Statistics
   */
  async getStatistics(doctorId) {
    try {
      const cacheKey = `doctor:${doctorId}:statistics`;
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const stats = await DoctorRepository.getStatistics(doctorId);

      await Cache.set(cacheKey, JSON.stringify(stats), CACHE_TTL.SHORT);

      return stats;
    } catch (error) {
      logger.error('Get doctor statistics error:', error);
      throw error;
    }
  }

  /**
   * Get top rated doctors
   * @param {number} limit - Number of doctors
   * @returns {Promise<Array>} Top rated doctors
   */
  async getTopRated(limit = 10) {
    try {
      const cacheKey = `doctors:top-rated:${limit}`;
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const doctors = await DoctorRepository.getTopRated(limit);

      await Cache.set(cacheKey, JSON.stringify(doctors), CACHE_TTL.MEDIUM);

      return doctors;
    } catch (error) {
      logger.error('Get top rated doctors error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new DoctorService();
