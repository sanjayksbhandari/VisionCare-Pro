/**
 * Authentication Controller
 * Handles HTTP requests for authentication operations
 * 
 * @module controllers/AuthController
 * @author VisionCare Pro Team
 */

import AuthService from '../services/AuthService.js';
import { successResponse } from '../utils/response.js';
import { asyncHandler } from '../middleware/errorHandler.js';

/**
 * Authentication Controller Class
 */
class AuthController {
  /**
   * Register new user
   * @route POST /api/auth/register
   * @access Public
   */
  register = asyncHandler(async (req, res) => {
    const result = await AuthService.register(req.body);

    res.status(201).json(
      successResponse('User registered successfully', result, 'Please check your email to verify your account')
    );
  });

  /**
   * Login user
   * @route POST /api/auth/login
   * @access Public
   */
  login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password);

    res.json(successResponse('Login successful', result));
  });

  /**
   * Refresh access token
   * @route POST /api/auth/refresh-token
   * @access Public
   */
  refreshToken = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    const result = await AuthService.refreshToken(refreshToken);

    res.json(successResponse('Token refreshed successfully', result));
  });

  /**
   * Logout user
   * @route POST /api/auth/logout
   * @access Private
   */
  logout = asyncHandler(async (req, res) => {
    const { accessToken, refreshToken } = req.body;
    await AuthService.logout(req.user.id, accessToken, refreshToken);

    res.json(successResponse('Logout successful'));
  });

  /**
   * Forgot password
   * @route POST /api/auth/forgot-password
   * @access Public
   */
  forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;
    await AuthService.forgotPassword(email);

    res.json(
      successResponse('Password reset email sent', null, 'Please check your email for reset instructions')
    );
  });

  /**
   * Reset password
   * @route POST /api/auth/reset-password
   * @access Public
   */
  resetPassword = asyncHandler(async (req, res) => {
    const { token, newPassword } = req.body;
    await AuthService.resetPassword(token, newPassword);

    res.json(successResponse('Password reset successful'));
  });

  /**
   * Change password
   * @route POST /api/auth/change-password
   * @access Private
   */
  changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    await AuthService.changePassword(req.user.id, currentPassword, newPassword);

    res.json(successResponse('Password changed successfully'));
  });

  /**
   * Verify email
   * @route POST /api/auth/verify-email
   * @access Public
   */
  verifyEmail = asyncHandler(async (req, res) => {
    const { token } = req.body;
    await AuthService.verifyEmail(token);

    res.json(successResponse('Email verified successfully'));
  });

  /**
   * Resend verification email
   * @route POST /api/auth/resend-verification
   * @access Public
   */
  resendVerificationEmail = asyncHandler(async (req, res) => {
    const { email } = req.body;
    await AuthService.resendVerificationEmail(email);

    res.json(
      successResponse('Verification email sent', null, 'Please check your email')
    );
  });

  /**
   * Get current user
   * @route GET /api/auth/me
   * @access Private
   */
  getCurrentUser = asyncHandler(async (req, res) => {
    const user = await AuthService.getCurrentUser(req.user.id);

    res.json(successResponse('User retrieved successfully', user));
  });
}

// Export singleton instance
export default new AuthController();
