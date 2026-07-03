/**
 * User Controller
 * Handles HTTP requests for user operations
 *
 * @module controllers/UserController
 * @author VisionCare Pro Team
 */

import UserService from '../services/UserService.js';
import { successResponse } from '../utils/response.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { assertSelfOrStaff } from '../utils/accessControl.js';

/**
 * User Controller Class
 */
class UserController {
  /**
   * Get user by ID
   * @route GET /api/users/:userId
   * @access Private
   */
  getUserById = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    assertSelfOrStaff(req.user, userId);

    const user = await UserService.getUserById(userId);

    res.json(successResponse('User retrieved successfully', user));
  });

  /**
   * Update user profile
   * @route PUT /api/users/:userId
   * @access Private
   */
  updateProfile = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    assertSelfOrStaff(req.user, userId);

    const user = await UserService.updateProfile(userId, req.body);

    res.json(successResponse('Profile updated successfully', user));
  });

  /**
   * Update user avatar
   * @route PUT /api/users/:userId/avatar
   * @access Private
   */
  updateAvatar = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    assertSelfOrStaff(req.user, userId);

    const { avatar } = req.body;
    const user = await UserService.updateAvatar(userId, avatar);

    res.json(successResponse('Avatar updated successfully', user));
  });

  /**
   * Get all users
   * @route GET /api/users
   * @access Private (Admin only)
   */
  getUsers = asyncHandler(async (req, res) => {
    const { role, search, isActive, page, limit, sortBy, sortOrder } = req.query;

    const filters = { role, search };
    if (isActive !== undefined) {
      filters.isActive = isActive === 'true';
    }

    const pagination = {
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 10,
      sortBy: sortBy || 'created_at',
      sortOrder: sortOrder || 'DESC',
    };

    const result = await UserService.getUsers(filters, pagination);

    res.json(successResponse('Users retrieved successfully', result));
  });

  /**
   * Deactivate user
   * @route POST /api/users/:userId/deactivate
   * @access Private (Admin only)
   */
  deactivateUser = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const user = await UserService.deactivateUser(userId);

    res.json(successResponse('User deactivated successfully', user));
  });

  /**
   * Reactivate user
   * @route POST /api/users/:userId/reactivate
   * @access Private (Admin only)
   */
  reactivateUser = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const user = await UserService.reactivateUser(userId);

    res.json(successResponse('User reactivated successfully', user));
  });

  /**
   * Get user statistics
   * @route GET /api/users/statistics
   * @access Private (Admin only)
   */
  getStatistics = asyncHandler(async (req, res) => {
    const stats = await UserService.getStatistics();

    res.json(successResponse('Statistics retrieved successfully', stats));
  });
}

// Export singleton instance
export default new UserController();
