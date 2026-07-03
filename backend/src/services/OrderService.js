/**
 * Order Service
 * Handles business logic for order operations
 * 
 * @module services/OrderService
 * @author VisionCare Pro Team
 */

import OrderRepository from '../repositories/OrderRepository.js';
import ProductRepository from '../repositories/ProductRepository.js';
import PatientRepository from '../repositories/PatientRepository.js';
import Cache from '../config/cache.js';
import logger from '../utils/logger.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';
import { ORDER_STATUS, PAYMENT_STATUS, CACHE_TTL } from '../utils/constants.js';
import config from '../config/environment.js';

/**
 * Order Service Class
 */
class OrderService {
  /**
   * Create order
   * @param {Object} orderData - Order data
   * @returns {Promise<Object>} Created order
   */
  async createOrder(orderData) {
    try {
      const {
        user_id,
        patient_id,
        items,
        shipping_address,
        notes,
        payment_method,
      } = orderData;

      let orderUserId = user_id;
      if (!orderUserId && patient_id) {
        const patient = await PatientRepository.findById(patient_id);
        if (!patient) {
          throw new NotFoundError('Patient not found');
        }
        orderUserId = patient.user_id;
      }

      if (!orderUserId) {
        throw new ValidationError('Either user_id or patient_id is required');
      }

      // Validate items
      if (!items || items.length === 0) {
        throw new ValidationError('Order must contain at least one item');
      }

      // Calculate totals and validate stock
      let subtotal = 0;
      const processedItems = [];

      for (const item of items) {
        const product = await ProductRepository.findById(item.product_id);

        if (!product) {
          throw new NotFoundError(`Product not found: ${item.product_id}`);
        }

        // Check stock
        const hasStock = await ProductRepository.checkStock(item.product_id, item.quantity);
        if (!hasStock) {
          throw new ValidationError(`Insufficient stock for product: ${product.name}`);
        }

        const itemTotal = product.price * item.quantity;
        subtotal += itemTotal;

        processedItems.push({
          product_id: item.product_id,
          quantity: item.quantity,
          price: product.price,
          subtotal: itemTotal - (item.discount || 0),
        });
      }

      // Calculate tax and shipping from configuration
      const tax = subtotal * config.order.taxRate;
      const shipping =
        subtotal >= config.order.freeShippingThreshold ? 0 : config.order.shippingFee;
      const total = subtotal + tax + shipping;

      // Create order
      const order = await OrderRepository.createWithItems(
        {
          user_id: orderUserId,
          status: ORDER_STATUS.PENDING,
          payment_status: PAYMENT_STATUS.PENDING,
          subtotal,
          tax,
          shipping_fee: shipping,
          discount: 0,
          total,
          payment_method: payment_method || 'cod',
          shipping_address,
          notes,
        },
        processedItems
      );

      // Update product stock
      for (const item of items) {
        await ProductRepository.updateStock(item.product_id, -item.quantity);
      }

      logger.info('Order created:', { orderId: order.id, userId: orderUserId, total });

      // Clear caches
      await Cache.del(`user:${orderUserId}:orders`);

      return order;
    } catch (error) {
      logger.error('Create order error:', error);
      throw error;
    }
  }

  /**
   * Get order by ID
   * @param {string} orderId - Order ID
   * @returns {Promise<Object>} Order with details
   */
  async getOrderById(orderId) {
    try {
      const order = await OrderRepository.findByIdWithDetails(orderId);

      if (!order) {
        throw new NotFoundError('Order not found');
      }

      return order;
    } catch (error) {
      logger.error('Get order error:', error);
      throw error;
    }
  }

  /**
   * Get order by order number
   * @param {string} orderNumber - Order number
   * @returns {Promise<Object>} Order with details
   */
  async getOrderByNumber(orderNumber) {
    try {
      const order = await OrderRepository.findByOrderNumber(orderNumber);

      if (!order) {
        throw new NotFoundError('Order not found');
      }

      return order;
    } catch (error) {
      logger.error('Get order by number error:', error);
      throw error;
    }
  }

  /**
   * Get patient orders
   * @param {string} patientId - Patient ID
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated orders
   */
  async getPatientOrders(patientId, pagination = {}) {
    try {
      const patient = await PatientRepository.findById(patientId);
      if (!patient) {
        throw new NotFoundError('Patient not found');
      }

      const result = await OrderRepository.getUserOrders(patient.user_id, pagination);
      return result;
    } catch (error) {
      logger.error('Get patient orders error:', error);
      throw error;
    }
  }

  /**
   * Get orders for authenticated user
   * @param {string} userId - User ID
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated orders
   */
  async getUserOrders(userId, pagination = {}) {
    try {
      const result = await OrderRepository.getUserOrders(userId, pagination);
      return result;
    } catch (error) {
      logger.error('Get user orders error:', error);
      throw error;
    }
  }

  /**
   * Update order status
   * @param {string} orderId - Order ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated order
   */
  async updateOrderStatus(orderId, status) {
    try {
      // Validate status
      const validStatuses = Object.values(ORDER_STATUS);
      if (!validStatuses.includes(status)) {
        throw new ValidationError('Invalid order status');
      }

      const order = await OrderRepository.findById(orderId);
      if (!order) {
        throw new NotFoundError('Order not found');
      }

      // Validate status transition
      this.validateOrderStatusTransition(order.status, status);

      const updatedOrder = await OrderRepository.updateStatus(orderId, status);

      logger.info('Order status updated:', { orderId, oldStatus: order.status, newStatus: status });

      // Clear cache
      await Cache.del(`user:${order.user_id}:orders`);

      return updatedOrder;
    } catch (error) {
      logger.error('Update order status error:', error);
      throw error;
    }
  }

  /**
   * Update payment status
   * @param {string} orderId - Order ID
   * @param {string} paymentStatus - New payment status
   * @param {Object} paymentDetails - Payment details
   * @returns {Promise<Object>} Updated order
   */
  async updatePaymentStatus(orderId, paymentStatus, paymentDetails = {}) {
    try {
      // Validate payment status
      const validStatuses = Object.values(PAYMENT_STATUS);
      if (!validStatuses.includes(paymentStatus)) {
        throw new ValidationError('Invalid payment status');
      }

      const order = await OrderRepository.findById(orderId);
      if (!order) {
        throw new NotFoundError('Order not found');
      }

      const updateData = { payment_status: paymentStatus };

      if (paymentStatus === PAYMENT_STATUS.PAID) {
        if (paymentDetails.payment_method) {
          updateData.payment_method = paymentDetails.payment_method;
        }

        // Auto-update order status to processing if still pending
        if (order.status === ORDER_STATUS.PENDING) {
          updateData.status = ORDER_STATUS.CONFIRMED;
        }
      }

      await OrderRepository.updatePaymentStatus(
        orderId,
        paymentStatus,
        paymentDetails.transaction_id || paymentDetails.payment_id || null
      );

      const updatedOrder = await OrderRepository.update(orderId, updateData);

      logger.info('Payment status updated:', { orderId, oldStatus: order.payment_status, newStatus: paymentStatus });

      // Clear cache
      await Cache.del(`user:${order.user_id}:orders`);

      return updatedOrder;
    } catch (error) {
      logger.error('Update payment status error:', error);
      throw error;
    }
  }

  /**
   * Cancel order
   * @param {string} orderId - Order ID
   * @param {string} reason - Cancellation reason
   * @returns {Promise<Object>} Updated order
   */
  async cancelOrder(orderId, reason) {
    try {
      const order = await OrderRepository.findByIdWithDetails(orderId);

      if (!order) {
        throw new NotFoundError('Order not found');
      }

      if (order.status === ORDER_STATUS.CANCELLED) {
        throw new ValidationError('Order is already cancelled');
      }

      if (order.status === ORDER_STATUS.DELIVERED || order.status === ORDER_STATUS.REFUNDED) {
        throw new ValidationError('Cannot cancel a delivered or completed order');
      }

      // Update order status
      const updatedOrder = await OrderRepository.updateStatus(orderId, ORDER_STATUS.CANCELLED);

      // Restore product stock
      for (const item of order.items) {
        await ProductRepository.updateStock(item.product_id, item.quantity);
      }

      logger.info('Order cancelled:', { orderId, reason });

      // Clear cache
      await Cache.del(`user:${order.user_id}:orders`);

      return updatedOrder;
    } catch (error) {
      logger.error('Cancel order error:', error);
      throw error;
    }
  }

  /**
   * Get recent orders
   * @param {number} limit - Number of orders
   * @returns {Promise<Array>} Recent orders
   */
  async getRecentOrders(limit = 10) {
    try {
      const orders = await OrderRepository.getRecent(limit);
      return orders;
    } catch (error) {
      logger.error('Get recent orders error:', error);
      throw error;
    }
  }

  /**
   * Get orders by status
   * @param {string} status - Order status
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated orders
   */
  async getOrdersByStatus(status, pagination = {}) {
    try {
      const result = await OrderRepository.getByStatus(status, pagination);
      return result;
    } catch (error) {
      logger.error('Get orders by status error:', error);
      throw error;
    }
  }

  /**
   * Get order statistics
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} Statistics
   */
  async getStatistics(filters = {}) {
    try {
      const cacheKey = `orders:statistics:${JSON.stringify(filters)}`;
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const stats = await OrderRepository.getStatistics(filters);

      await Cache.set(cacheKey, JSON.stringify(stats), CACHE_TTL.SHORT);

      return stats;
    } catch (error) {
      logger.error('Get order statistics error:', error);
      throw error;
    }
  }

  /**
   * Get sales by date range
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {Promise<Object>} Sales data
   */
  async getSalesByDateRange(startDate, endDate) {
    try {
      const sales = await OrderRepository.getSalesByDateRange(startDate, endDate);
      return sales;
    } catch (error) {
      logger.error('Get sales by date range error:', error);
      throw error;
    }
  }

  /**
   * Validate order status transition
   * @param {string} currentStatus - Current status
   * @param {string} newStatus - New status
   * @throws {ValidationError} If transition is invalid
   * @private
   */
  validateOrderStatusTransition(currentStatus, newStatus) {
    const validTransitions = {
      [ORDER_STATUS.PENDING]: [ORDER_STATUS.CONFIRMED, ORDER_STATUS.CANCELLED],
      [ORDER_STATUS.CONFIRMED]: [ORDER_STATUS.PROCESSING, ORDER_STATUS.CANCELLED],
      [ORDER_STATUS.PROCESSING]: [ORDER_STATUS.SHIPPED, ORDER_STATUS.CANCELLED],
      [ORDER_STATUS.SHIPPED]: [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED],
      [ORDER_STATUS.DELIVERED]: [ORDER_STATUS.REFUNDED],
      [ORDER_STATUS.REFUNDED]: [],
      [ORDER_STATUS.CANCELLED]: [],
    };

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      throw new ValidationError(
        `Invalid status transition from ${currentStatus} to ${newStatus}`
      );
    }
  }
}

// Export singleton instance
export default new OrderService();
