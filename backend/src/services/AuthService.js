/**
 * Authentication Service
 * Handles user authentication, registration, and token management
 * 
 * @module services/AuthService
 * @author VisionCare Pro Team
 */

import UserRepository from '../repositories/UserRepository.js';
import PatientRepository from '../repositories/PatientRepository.js';
import DoctorRepository from '../repositories/DoctorRepository.js';
import Cache from '../config/cache.js';
import logger from '../utils/logger.js';
import { passwordHelper, tokenHelper, stringHelper } from '../utils/helpers.js';
import {
  AuthenticationError,
  ValidationError,
  ConflictError,
  NotFoundError,
} from '../utils/errors.js';
import { USER_ROLES, CACHE_TTL } from '../utils/constants.js';
import config from '../config/environment.js';

/**
 * Authentication Service Class
 */
class AuthService {
  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} Created user and tokens
   */
  async register(userData) {
    try {
      // Check if user already exists
      const existingUser = await UserRepository.findByEmail(userData.email);
      if (existingUser) {
        throw new ConflictError('Email already registered');
      }

      // Validate password strength
      const passwordValidation = passwordHelper.validateStrength(userData.password);
      if (!passwordValidation.isValid) {
        throw new ValidationError('Password does not meet requirements', passwordValidation.errors);
      }

      // Hash password
      const passwordHash = await passwordHelper.hash(userData.password);

      // Prepare user data
      const userToCreate = {
        email: userData.email.toLowerCase(),
        password_hash: passwordHash,
        role: userData.role || USER_ROLES.PATIENT,
        first_name: userData.firstName || userData.first_name,
        last_name: userData.lastName || userData.last_name,
        phone: userData.phone,
        date_of_birth: userData.dateOfBirth || userData.date_of_birth,
        gender: userData.gender,
      };

      // Create user with address if provided
      const user = await UserRepository.createWithAddress(
        userToCreate,
        userData.address
      );

      // Create role-specific profile
      if (user.role === USER_ROLES.PATIENT) {
        await PatientRepository.createProfile({
          user_id: user.id,
          ...userData.patient_data,
        });
      } else if (user.role === USER_ROLES.DOCTOR) {
        if (userData.doctor_data && userData.qualifications?.length) {
          await DoctorRepository.createWithQualifications(
            {
              user_id: user.id,
              ...userData.doctor_data,
            },
            userData.qualifications
          );
        }
      }

      // Generate verification token
      const verificationToken = await this.createEmailVerificationToken(user.id);

      // TODO: Send verification email
      logger.info('User registered successfully:', { userId: user.id, email: user.email });

      // Remove sensitive data
      delete user.password_hash;

      return {
        user,
        verificationToken, // Remove in production, send via email
        message: 'Registration successful. Please verify your email.',
      };
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} User data and tokens
   */
  async login(email, password) {
    try {
      // Find user with password
      const user = await UserRepository.findByEmailWithPassword(email.toLowerCase());

      if (!user) {
        throw new AuthenticationError('Invalid email or password');
      }

      // Check if user is active
      if (!user.is_active) {
        throw new AuthenticationError('Account has been deactivated');
      }

      // Verify password
      const isPasswordValid = await passwordHelper.compare(password, user.password_hash);

      if (!isPasswordValid) {
        throw new AuthenticationError('Invalid email or password');
      }

      // Generate tokens
      const { accessToken, refreshToken } = await this.generateTokens(user);

      // Update last login
      await UserRepository.updateLastLogin(user.id);

      // Store refresh token
      await this.storeRefreshToken(user.id, refreshToken);

      // Remove sensitive data
      delete user.password_hash;

      logger.info('User logged in successfully:', { userId: user.id, email: user.email });

      return {
        user,
        accessToken,
        refreshToken,
        expiresIn: config.jwt.expiresIn,
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Refresh access token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<Object>} New tokens
   */
  async refreshToken(refreshToken) {
    try {
      // Verify refresh token
      const decoded = tokenHelper.verify(refreshToken, true);

      // Check if refresh token is blacklisted
      const isBlacklisted = await Cache.get(`blacklist:refresh:${refreshToken}`);
      if (isBlacklisted) {
        throw new AuthenticationError('Refresh token has been revoked');
      }

      // Get user
      const user = await UserRepository.findById(decoded.userId);

      if (!user || !user.is_active) {
        throw new AuthenticationError('Invalid refresh token');
      }

      // Generate new tokens
      const tokens = await this.generateTokens(user);

      // Blacklist old refresh token
      await Cache.set(
        `blacklist:refresh:${refreshToken}`,
        '1',
        CACHE_TTL.LONG
      );

      // Store new refresh token
      await this.storeRefreshToken(user.id, tokens.refreshToken);

      logger.info('Token refreshed successfully:', { userId: user.id });

      return tokens;
    } catch (error) {
      logger.error('Token refresh error:', error);
      throw error;
    }
  }

  /**
   * Logout user
   * @param {string} userId - User ID
   * @param {string} accessToken - Access token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<void>}
   */
  async logout(userId, accessToken, refreshToken) {
    try {
      // Blacklist tokens
      const accessTokenTTL = 3600; // 1 hour
      const refreshTokenTTL = CACHE_TTL.LONG;

      await Promise.all([
        Cache.set(`blacklist:${accessToken}`, '1', accessTokenTTL),
        Cache.set(`blacklist:refresh:${refreshToken}`, '1', refreshTokenTTL),
      ]);

      logger.info('User logged out successfully:', { userId });
    } catch (error) {
      logger.error('Logout error:', error);
      throw error;
    }
  }

  /**
   * Request password reset
   * @param {string} email - User email
   * @returns {Promise<Object>} Reset token (for development only)
   */
  async forgotPassword(email) {
    try {
      const user = await UserRepository.findByEmail(email.toLowerCase());

      if (!user) {
        // Don't reveal if email exists
        return {
          message: 'If email exists, password reset link has been sent',
        };
      }

      // Generate reset token
      const resetToken = stringHelper.random(32);

      // Store reset token in cache (expires in 1 hour)
      await Cache.set(
        `password-reset:${resetToken}`,
        user.id,
        CACHE_TTL.SHORT
      );

      // TODO: Send reset email
      logger.info('Password reset requested:', { userId: user.id, email: user.email });

      return {
        message: 'If email exists, password reset link has been sent',
        resetToken, // Remove in production, send via email
      };
    } catch (error) {
      logger.error('Forgot password error:', error);
      throw error;
    }
  }

  /**
   * Reset password
   * @param {string} resetToken - Reset token
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} Success message
   */
  async resetPassword(resetToken, newPassword) {
    try {
      // Get user ID from cache
      const userId = await Cache.get(`password-reset:${resetToken}`);

      if (!userId) {
        throw new AuthenticationError('Invalid or expired reset token');
      }

      // Validate password strength
      const passwordValidation = passwordHelper.validateStrength(newPassword);
      if (!passwordValidation.isValid) {
        throw new ValidationError('Password does not meet requirements', passwordValidation.errors);
      }

      // Hash new password
      const passwordHash = await passwordHelper.hash(newPassword);

      // Update password
      await UserRepository.updatePassword(userId, passwordHash);

      // Delete reset token
      await Cache.del(`password-reset:${resetToken}`);

      logger.info('Password reset successfully:', { userId });

      return {
        message: 'Password reset successful',
      };
    } catch (error) {
      logger.error('Reset password error:', error);
      throw error;
    }
  }

  /**
   * Change password
   * @param {string} userId - User ID
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} Success message
   */
  async changePassword(userId, currentPassword, newPassword) {
    try {
      // Get user with password
      const user = await UserRepository.findById(userId);
      
      if (!user) {
        throw new NotFoundError('User not found');
      }

      const userWithPassword = await UserRepository.findByEmailWithPassword(user.email);

      // Verify current password
      const isPasswordValid = await passwordHelper.compare(
        currentPassword,
        userWithPassword.password_hash
      );

      if (!isPasswordValid) {
        throw new AuthenticationError('Current password is incorrect');
      }

      // Validate new password strength
      const passwordValidation = passwordHelper.validateStrength(newPassword);
      if (!passwordValidation.isValid) {
        throw new ValidationError('Password does not meet requirements', passwordValidation.errors);
      }

      // Hash new password
      const passwordHash = await passwordHelper.hash(newPassword);

      // Update password
      await UserRepository.updatePassword(userId, passwordHash);

      logger.info('Password changed successfully:', { userId });

      return {
        message: 'Password changed successfully',
      };
    } catch (error) {
      logger.error('Change password error:', error);
      throw error;
    }
  }

  /**
   * Verify email
   * @param {string} verificationToken - Verification token
   * @returns {Promise<Object>} Success message
   */
  async verifyEmail(verificationToken) {
    try {
      // Get user ID from cache
      const userId = await Cache.get(`email-verification:${verificationToken}`);

      if (!userId) {
        throw new AuthenticationError('Invalid or expired verification token');
      }

      // Verify email
      await UserRepository.verifyEmail(userId);

      // Delete verification token
      await Cache.del(`email-verification:${verificationToken}`);

      logger.info('Email verified successfully:', { userId });

      return {
        message: 'Email verified successfully',
      };
    } catch (error) {
      logger.error('Email verification error:', error);
      throw error;
    }
  }

  /**
   * Resend email verification
   * @param {string} email - User email
   * @returns {Promise<Object>} Success message
   */
  async resendVerificationEmail(email) {
    try {
      const user = await UserRepository.findByEmail(email.toLowerCase());

      if (!user) {
        return {
          message: 'If email exists, verification link has been sent',
        };
      }

      if (user.is_email_verified) {
        return {
          message: 'Email is already verified',
        };
      }

      // Generate new verification token
      const verificationToken = await this.createEmailVerificationToken(user.id);

      // TODO: Send verification email
      logger.info('Verification email resent:', { userId: user.id });

      return {
        message: 'Verification email sent',
        verificationToken, // Remove in production
      };
    } catch (error) {
      logger.error('Resend verification email error:', error);
      throw error;
    }
  }

  /**
   * Generate access and refresh tokens
   * @param {Object} user - User object
   * @returns {Promise<Object>} Tokens
   * @private
   */
  async generateTokens(user) {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      isEmailVerified: user.is_email_verified,
    };

    const accessToken = tokenHelper.generateAccessToken(payload);
    const refreshToken = tokenHelper.generateRefreshToken({ userId: user.id, email: user.email });

    return { accessToken, refreshToken };
  }

  /**
   * Store refresh token in cache
   * @param {string} userId - User ID
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<void>}
   * @private
   */
  async storeRefreshToken(userId, refreshToken) {
    await Cache.set(
      `refresh-token:${userId}`,
      refreshToken,
      CACHE_TTL.LONG
    );
  }

  /**
   * Create email verification token
   * @param {string} userId - User ID
   * @returns {Promise<string>} Verification token
   * @private
   */
  async createEmailVerificationToken(userId) {
    const token = stringHelper.random(32);
    
    await Cache.set(
      `email-verification:${token}`,
      userId,
      CACHE_TTL.MEDIUM
    );

    return token;
  }

  /**
   * Get current user info
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User with role data
   */
  async getCurrentUser(userId) {
    try {
      const user = await UserRepository.findByIdWithRoleData(userId);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      // Remove sensitive data
      delete user.password_hash;

      return user;
    } catch (error) {
      logger.error('Get current user error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new AuthService();
