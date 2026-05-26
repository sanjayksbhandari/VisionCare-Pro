/**
 * Patient Service
 * Handles business logic for patient operations
 * 
 * @module services/PatientService
 * @author VisionCare Pro Team
 */

import PatientRepository from '../repositories/PatientRepository.js';
import UserRepository from '../repositories/UserRepository.js';
import Cache from '../config/cache.js';
import logger from '../utils/logger.js';
import { NotFoundError, ConflictError } from '../utils/errors.js';
import { CACHE_TTL } from '../utils/constants.js';

/**
 * Patient Service Class
 */
class PatientService {
  /**
   * Get patient by ID
   * @param {string} patientId - Patient ID
   * @returns {Promise<Object>} Patient with user details
   */
  async getPatientById(patientId) {
    try {
      const cacheKey = `patient:${patientId}`;
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const patient = await PatientRepository.findByIdWithUser(patientId);

      if (!patient) {
        throw new NotFoundError('Patient not found');
      }

      await Cache.set(cacheKey, JSON.stringify(patient), CACHE_TTL.MEDIUM);

      return patient;
    } catch (error) {
      logger.error('Get patient error:', error);
      throw error;
    }
  }

  /**
   * Get patient by user ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Patient object
   */
  async getPatientByUserId(userId) {
    try {
      const patient = await PatientRepository.findByUserId(userId);

      if (!patient) {
        throw new NotFoundError('Patient profile not found');
      }

      return patient;
    } catch (error) {
      logger.error('Get patient by user ID error:', error);
      throw error;
    }
  }

  /**
   * Create patient profile
   * @param {string} userId - User ID
   * @param {Object} patientData - Patient data
   * @returns {Promise<Object>} Created patient
   */
  async createProfile(userId, patientData) {
    try {
      // Check if user exists and is a patient
      const user = await UserRepository.findById(userId);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      if (user.role !== 'patient') {
        throw new ConflictError('User is not a patient');
      }

      // Check if profile already exists
      const existingProfile = await PatientRepository.findByUserId(userId);

      if (existingProfile) {
        throw new ConflictError('Patient profile already exists');
      }

      const patient = await PatientRepository.createProfile({
        user_id: userId,
        ...patientData,
      });

      logger.info('Patient profile created:', { patientId: patient.id, userId });

      return patient;
    } catch (error) {
      logger.error('Create patient profile error:', error);
      throw error;
    }
  }

  /**
   * Update patient medical information
   * @param {string} patientId - Patient ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated patient
   */
  async updateMedicalInfo(patientId, updateData) {
    try {
      const patient = await PatientRepository.updateMedicalInfo(patientId, updateData);

      // Clear cache
      await Cache.del(`patient:${patientId}`);

      logger.info('Patient medical info updated:', { patientId });

      return patient;
    } catch (error) {
      logger.error('Update medical info error:', error);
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
      const cacheKey = `patient:${patientId}:medical-history`;
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const history = await PatientRepository.getMedicalHistory(patientId);

      await Cache.set(cacheKey, JSON.stringify(history), CACHE_TTL.SHORT);

      return history;
    } catch (error) {
      logger.error('Get medical history error:', error);
      throw error;
    }
  }

  /**
   * Get patient appointments
   * @param {string} patientId - Patient ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Appointments
   */
  async getAppointments(patientId, options = {}) {
    try {
      const appointments = await PatientRepository.getAppointments(patientId, options);
      return appointments;
    } catch (error) {
      logger.error('Get patient appointments error:', error);
      throw error;
    }
  }

  /**
   * Get patient orders
   * @param {string} patientId - Patient ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Orders
   */
  async getOrders(patientId, options = {}) {
    try {
      const orders = await PatientRepository.getOrders(patientId, options);
      return orders;
    } catch (error) {
      logger.error('Get patient orders error:', error);
      throw error;
    }
  }

  /**
   * Get patient statistics
   * @param {string} patientId - Patient ID
   * @returns {Promise<Object>} Statistics
   */
  async getStatistics(patientId) {
    try {
      const cacheKey = `patient:${patientId}:statistics`;
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const stats = await PatientRepository.getStatistics(patientId);

      await Cache.set(cacheKey, JSON.stringify(stats), CACHE_TTL.SHORT);

      return stats;
    } catch (error) {
      logger.error('Get patient statistics error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new PatientService();
