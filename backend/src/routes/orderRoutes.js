/**
 * Order Routes
 * Defines routes for order operations
 * 
 * @module routes/orderRoutes
 * @author VisionCare Pro Team
 */

import express from 'express';
import OrderController from '../controllers/OrderController.js';
import { authenticate } from '../middleware/authentication.js';
import { requireAdmin, anyOf, requirePatient } from '../middleware/authorization.js';
import { validateBody, validateParams } from '../middleware/validation.js';
import { orderValidation, commonValidation } from '../utils/validators.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * @route   GET /api/orders/statistics
 * @desc    Get order statistics
 * @access  Private (Admin only)
 */
router.get('/statistics', authenticate, requireAdmin, OrderController.getStatistics);

/**
 * @route   GET /api/orders/recent
 * @desc    Get recent orders
 * @access  Private (Admin only)
 */
router.get('/recent', authenticate, requireAdmin, apiLimiter, OrderController.getRecentOrders);

/**
 * @route   GET /api/orders/sales
 * @desc    Get sales by date range
 * @access  Private (Admin only)
 */
router.get('/sales', authenticate, requireAdmin, OrderController.getSalesByDateRange);

/**
 * @route   GET /api/orders/status/:status
 * @desc    Get orders by status
 * @access  Private (Admin only)
 */
router.get('/status/:status', authenticate, requireAdmin, apiLimiter, OrderController.getOrdersByStatus);

/**
 * @route   POST /api/orders
 * @desc    Create order
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  validateBody(orderValidation.createOrder),
  OrderController.createOrder
);

/**
 * @route   GET /api/orders/me
 * @desc    Get current user's orders
 * @access  Private
 */
router.get('/me', authenticate, apiLimiter, OrderController.getMyOrders);

/**
 * @route   GET /api/orders/patient/:patientId
 * @desc    Get patient orders
 * @access  Private
 */
router.get(
  '/patient/:patientId',
  authenticate,
  validateParams(commonValidation.idParam('patientId')),
  apiLimiter,
  OrderController.getPatientOrders
);

/**
 * @route   GET /api/orders/number/:orderNumber
 * @desc    Get order by order number
 * @access  Private
 */
router.get('/number/:orderNumber', authenticate, OrderController.getOrderByNumber);

/**
 * @route   GET /api/orders/:orderId
 * @desc    Get order by ID
 * @access  Private
 */
router.get(
  '/:orderId',
  authenticate,
  validateParams(commonValidation.idParam('orderId')),
  OrderController.getOrderById
);

/**
 * @route   PUT /api/orders/:orderId/status
 * @desc    Update order status
 * @access  Private (Admin only)
 */
router.put(
  '/:orderId/status',
  authenticate,
  requireAdmin,
  validateParams(commonValidation.idParam('orderId')),
  validateBody(orderValidation.updateStatus),
  OrderController.updateOrderStatus
);

/**
 * @route   PUT /api/orders/:orderId/payment-status
 * @desc    Update payment status
 * @access  Private
 */
router.put(
  '/:orderId/payment-status',
  authenticate,
  validateParams(commonValidation.idParam('orderId')),
  validateBody(orderValidation.updatePaymentStatus),
  OrderController.updatePaymentStatus
);

/**
 * @route   POST /api/orders/:orderId/cancel
 * @desc    Cancel order
 * @access  Private
 */
router.post(
  '/:orderId/cancel',
  authenticate,
  validateParams(commonValidation.idParam('orderId')),
  validateBody(orderValidation.cancelOrder),
  OrderController.cancelOrder
);

export default router;
