/**
 * User Routes
 * Defines routes for user operations
 * 
 * @module routes/userRoutes
 * @author VisionCare Pro Team
 */

import express from 'express';
import UserController from '../controllers/UserController.js';
import { authenticate } from '../middleware/authentication.js';
import { authorize, requireAdmin } from '../middleware/authorization.js';
import { validateBody, validateParams } from '../middleware/validation.js';
import { userValidation, commonValidation } from '../utils/validators.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * @route   GET /api/users/statistics
 * @desc    Get user statistics
 * @access  Private (Admin only)
 */
router.get('/statistics', authenticate, requireAdmin, UserController.getStatistics);

/**
 * @route   GET /api/users
 * @desc    Get all users with filters
 * @access  Private (Admin only)
 */
router.get('/', authenticate, requireAdmin, apiLimiter, UserController.getUsers);

/**
 * @route   GET /api/users/:userId
 * @desc    Get user by ID
 * @access  Private
 */
router.get(
  '/:userId',
  authenticate,
  validateParams(commonValidation.idParam('userId')),
  UserController.getUserById
);

/**
 * @route   PUT /api/users/:userId
 * @desc    Update user profile
 * @access  Private
 */
router.put(
  '/:userId',
  authenticate,
  validateParams(commonValidation.idParam('userId')),
  validateBody(userValidation.updateProfile),
  UserController.updateProfile
);

/**
 * @route   PUT /api/users/:userId/avatar
 * @desc    Update user avatar
 * @access  Private
 */
router.put(
  '/:userId/avatar',
  authenticate,
  validateParams(commonValidation.idParam('userId')),
  validateBody(userValidation.updateAvatar),
  UserController.updateAvatar
);

/**
 * @route   POST /api/users/:userId/deactivate
 * @desc    Deactivate user account
 * @access  Private (Admin only)
 */
router.post(
  '/:userId/deactivate',
  authenticate,
  requireAdmin,
  validateParams(commonValidation.idParam('userId')),
  UserController.deactivateUser
);

/**
 * @route   POST /api/users/:userId/reactivate
 * @desc    Reactivate user account
 * @access  Private (Admin only)
 */
router.post(
  '/:userId/reactivate',
  authenticate,
  requireAdmin,
  validateParams(commonValidation.idParam('userId')),
  UserController.reactivateUser
);

export default router;
