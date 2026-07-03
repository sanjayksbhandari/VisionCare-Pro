/**
 * Order Controller
 * Handles HTTP requests for order operations
 *
 * @module controllers/OrderController
 * @author VisionCare Pro Team
 */

import OrderService from '../services/OrderService.js';
import PatientRepository from '../repositories/PatientRepository.js';
import { successResponse } from '../utils/response.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  assertOrderAccess,
  assertOrderCreationAccess,
  assertPatientOrdersAccess,
} from '../utils/accessControl.js';
import { USER_ROLES } from '../utils/constants.js';

/**
 * Order Controller Class
 */
class OrderController {
  /**
   * Create order
   * @route POST /api/orders
   * @access Private
   */
  createOrder = asyncHandler(async (req, res) => {
    const orderPayload = {
      ...req.body,
      user_id: req.body.user_id || req.user.id,
    };

    await assertOrderCreationAccess(req.user, orderPayload);

    if (req.user.role === USER_ROLES.PATIENT && !orderPayload.patient_id) {
      const patient = await PatientRepository.findByUserId(req.user.id);
      if (patient) {
        orderPayload.patient_id = patient.id;
      }
    }

    const order = await OrderService.createOrder(orderPayload);

    res.status(201).json(successResponse('Order created successfully', order));
  });

  /**
   * Get current user's orders
   * @route GET /api/orders/me
   * @access Private
   */
  getMyOrders = asyncHandler(async (req, res) => {
    const { page, limit, sortBy, sortOrder } = req.query;

    const pagination = {
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 10,
      sortBy: sortBy || 'created_at',
      sortOrder: sortOrder || 'DESC',
    };

    const result = await OrderService.getUserOrders(req.user.id, pagination);

    res.json(successResponse('Orders retrieved successfully', result));
  });

  /**
   * Get order by ID
   * @route GET /api/orders/:orderId
   * @access Private
   */
  getOrderById = asyncHandler(async (req, res) => {
    const { orderId } = req.params;
    const order = await OrderService.getOrderById(orderId);
    await assertOrderAccess(req.user, order);

    res.json(successResponse('Order retrieved successfully', order));
  });

  /**
   * Get order by order number
   * @route GET /api/orders/number/:orderNumber
   * @access Private
   */
  getOrderByNumber = asyncHandler(async (req, res) => {
    const { orderNumber } = req.params;
    const order = await OrderService.getOrderByNumber(orderNumber);
    await assertOrderAccess(req.user, order);

    res.json(successResponse('Order retrieved successfully', order));
  });

  /**
   * Get patient orders
   * @route GET /api/orders/patient/:patientId
   * @access Private
   */
  getPatientOrders = asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    const { page, limit, sortBy, sortOrder } = req.query;

    await assertPatientOrdersAccess(req.user, patientId);

    const pagination = {
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 10,
      sortBy: sortBy || 'created_at',
      sortOrder: sortOrder || 'DESC',
    };

    const result = await OrderService.getPatientOrders(patientId, pagination);

    res.json(successResponse('Orders retrieved successfully', result));
  });

  /**
   * Update order status
   * @route PUT /api/orders/:orderId/status
   * @access Private (Admin only)
   */
  updateOrderStatus = asyncHandler(async (req, res) => {
    const { orderId } = req.params;
    const { status } = req.body;
    const order = await OrderService.updateOrderStatus(orderId, status);

    res.json(successResponse('Order status updated successfully', order));
  });

  /**
   * Update payment status
   * @route PUT /api/orders/:orderId/payment-status
   * @access Private
   */
  updatePaymentStatus = asyncHandler(async (req, res) => {
    const { orderId } = req.params;
    const { paymentStatus, paymentDetails } = req.body;
    const existingOrder = await OrderService.getOrderById(orderId);
    await assertOrderAccess(req.user, existingOrder);

    const order = await OrderService.updatePaymentStatus(orderId, paymentStatus, paymentDetails);

    res.json(successResponse('Payment status updated successfully', order));
  });

  /**
   * Cancel order
   * @route POST /api/orders/:orderId/cancel
   * @access Private
   */
  cancelOrder = asyncHandler(async (req, res) => {
    const { orderId } = req.params;
    const { reason } = req.body;
    const existingOrder = await OrderService.getOrderById(orderId);
    await assertOrderAccess(req.user, existingOrder);

    const order = await OrderService.cancelOrder(orderId, reason);

    res.json(successResponse('Order cancelled successfully', order));
  });

  /**
   * Get recent orders
   * @route GET /api/orders/recent
   * @access Private (Admin only)
   */
  getRecentOrders = asyncHandler(async (req, res) => {
    const { limit } = req.query;
    const orders = await OrderService.getRecentOrders(limit ? parseInt(limit, 10) : 10);

    res.json(successResponse('Recent orders retrieved successfully', orders));
  });

  /**
   * Get orders by status
   * @route GET /api/orders/status/:status
   * @access Private (Admin only)
   */
  getOrdersByStatus = asyncHandler(async (req, res) => {
    const { status } = req.params;
    const { page, limit, sortBy, sortOrder } = req.query;

    const pagination = {
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 10,
      sortBy: sortBy || 'created_at',
      sortOrder: sortOrder || 'DESC',
    };

    const result = await OrderService.getOrdersByStatus(status, pagination);

    res.json(successResponse('Orders retrieved successfully', result));
  });

  /**
   * Get order statistics
   * @route GET /api/orders/statistics
   * @access Private (Admin only)
   */
  getStatistics = asyncHandler(async (req, res) => {
    const { patientId, startDate, endDate } = req.query;

    const filters = {};
    if (patientId) filters.patient_id = patientId;
    if (startDate) filters.startDate = new Date(startDate);
    if (endDate) filters.endDate = new Date(endDate);

    const stats = await OrderService.getStatistics(filters);

    res.json(successResponse('Statistics retrieved successfully', stats));
  });

  /**
   * Get sales by date range
   * @route GET /api/orders/sales
   * @access Private (Admin only)
   */
  getSalesByDateRange = asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;
    const sales = await OrderService.getSalesByDateRange(new Date(startDate), new Date(endDate));

    res.json(successResponse('Sales data retrieved successfully', sales));
  });
}

// Export singleton instance
export default new OrderController();
