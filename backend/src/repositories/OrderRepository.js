/**
 * Order Repository
 * Handles database operations for orders
 * 
 * @module repositories/OrderRepository
 * @author VisionCare Pro Team
 */

import BaseRepository from './BaseRepository.js';
import logger from '../utils/logger.js';
import { NotFoundError } from '../utils/errors.js';

/**
 * Order Repository Class
 */
class OrderRepository extends BaseRepository {
  constructor() {
    super('orders');
  }

  /**
   * Create order with items
   * @param {Object} orderData - Order data
   * @param {Array} items - Order items
   * @returns {Promise<Object>} Created order with items
   */
  async createWithItems(orderData, items) {
    return await this.transaction(async (client) => {
      // Generate order number
      const orderNumber = await this.generateOrderNumber();

      // Create order
      const orderQuery = `
        INSERT INTO ${this.tableName}
        (user_id, order_number, status, subtotal, tax, shipping_fee, 
         discount, total, payment_method, payment_status, payment_id, 
         shipping_address, notes)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING *
      `;

      const orderValues = [
        orderData.user_id,
        orderNumber,
        orderData.status || 'pending',
        orderData.subtotal,
        orderData.tax || 0,
        orderData.shipping_fee || 0,
        orderData.discount || 0,
        orderData.total,
        orderData.payment_method,
        orderData.payment_status || 'pending',
        orderData.payment_id || null,
        JSON.stringify(orderData.shipping_address),
        orderData.notes || null,
      ];

      const orderResult = await client.query(orderQuery, orderValues);
      const order = orderResult.rows[0];

      // Insert order items
      if (items && items.length > 0) {
        const itemValues = [];
        const itemPlaceholders = [];

        items.forEach((item, index) => {
          const offset = index * 5;
          itemPlaceholders.push(
            `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5})`
          );
          itemValues.push(
            order.id,
            item.product_id,
            item.quantity,
            item.price,
            item.subtotal
          );
        });

        const itemQuery = `
          INSERT INTO order_items
          (order_id, product_id, quantity, price, subtotal)
          VALUES ${itemPlaceholders.join(', ')}
          RETURNING *
        `;

        const itemResult = await client.query(itemQuery, itemValues);
        order.items = itemResult.rows;
      }

      logger.info('Created order with items:', { orderId: order.id, orderNumber });
      return order;
    });
  }

  /**
   * Generate unique order number
   * @returns {Promise<string>} Order number
   */
  async generateOrderNumber() {
    const prefix = 'ORD';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}${timestamp}${random}`;
  }

  /**
   * Find order by order number
   * @param {string} orderNumber - Order number
   * @returns {Promise<Object|null>} Order object
   */
  async findByOrderNumber(orderNumber) {
    try {
      return await this.findOne({ order_number: orderNumber });
    } catch (error) {
      logger.error('Error finding order by number:', error);
      throw error;
    }
  }

  /**
   * Get order with items and user details
   * @param {string} orderId - Order ID
   * @returns {Promise<Object>} Order with complete details
   */
  async findByIdWithDetails(orderId) {
    try {
      const query = `
        SELECT 
          o.*,
          json_build_object(
            'id', u.id,
            'email', u.email,
            'first_name', u.first_name,
            'last_name', u.last_name,
            'phone', u.phone
          ) as user,
          json_agg(
            json_build_object(
              'id', oi.id,
              'product_id', oi.product_id,
              'product_name', p.name,
              'product_image', p.images[1],
              'quantity', oi.quantity,
              'price', oi.price,
              'subtotal', oi.subtotal
            ) ORDER BY oi.created_at
          ) as items
        FROM ${this.tableName} o
        JOIN users u ON o.user_id = u.id
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE o.id = $1
        GROUP BY o.id, u.id
      `;

      const result = await this.db.query(query, [orderId]);
      
      if (result.rows.length === 0) {
        throw new NotFoundError('Order not found');
      }

      return result.rows[0];
    } catch (error) {
      logger.error('Error finding order with details:', error);
      throw error;
    }
  }

  /**
   * Get user orders
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Paginated orders
   */
  async getUserOrders(userId, options = {}) {
    try {
      const { status, page = 1, limit = 10 } = options;
      const offset = (page - 1) * limit;

      let whereConditions = ['o.user_id = $1'];
      const values = [userId];
      let paramIndex = 2;

      if (status) {
        whereConditions.push(`o.status = $${paramIndex}`);
        values.push(status);
        paramIndex++;
      }

      const whereClause = `WHERE ${whereConditions.join(' AND ')}`;

      const query = `
        SELECT 
          o.*,
          json_agg(
            json_build_object(
              'product_name', p.name,
              'product_image', p.images[1],
              'quantity', oi.quantity,
              'price', oi.price
            )
          ) as items
        FROM ${this.tableName} o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.id
        ${whereClause}
        GROUP BY o.id
        ORDER BY o.created_at DESC
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

      values.push(limit, offset);

      const countQuery = `
        SELECT COUNT(*)
        FROM ${this.tableName} o
        ${whereClause}
      `;

      const [result, countResult] = await Promise.all([
        this.db.query(query, values),
        this.db.query(countQuery, values.slice(0, -2)),
      ]);

      const totalCount = parseInt(countResult.rows[0].count);

      return {
        data: result.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasMore: page * limit < totalCount,
        },
      };
    } catch (error) {
      logger.error('Error getting user orders:', error);
      throw error;
    }
  }

  /**
   * Update order status
   * @param {string} orderId - Order ID
   * @param {string} status - New status
   * @param {Object} additionalData - Additional data (tracking_number, notes)
   * @returns {Promise<Object>} Updated order
   */
  async updateStatus(orderId, status, additionalData = {}) {
    try {
      const updateData = { status };

      if (additionalData.tracking_number) {
        updateData.tracking_number = additionalData.tracking_number;
      }

      if (additionalData.notes) {
        updateData.notes = additionalData.notes;
      }

      return await this.update(orderId, updateData);
    } catch (error) {
      logger.error('Error updating order status:', error);
      throw error;
    }
  }

  /**
   * Update payment status
   * @param {string} orderId - Order ID
   * @param {string} paymentStatus - Payment status
   * @param {string} paymentId - Payment ID
   * @returns {Promise<Object>} Updated order
   */
  async updatePaymentStatus(orderId, paymentStatus, paymentId = null) {
    try {
      const updateData = { payment_status: paymentStatus };
      
      if (paymentId) {
        updateData.payment_id = paymentId;
      }

      return await this.update(orderId, updateData);
    } catch (error) {
      logger.error('Error updating payment status:', error);
      throw error;
    }
  }

  /**
   * Get orders by status
   * @param {string} status - Order status
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated orders
   */
  async getByStatus(status, pagination = {}) {
    try {
      return await this.findWithPagination({ status }, pagination);
    } catch (error) {
      logger.error('Error getting orders by status:', error);
      throw error;
    }
  }

  /**
   * Get recent orders
   * @param {number} limit - Number of orders to return
   * @returns {Promise<Array>} Recent orders
   */
  async getRecent(limit = 10) {
    try {
      const query = `
        SELECT 
          o.*,
          json_build_object(
            'first_name', u.first_name,
            'last_name', u.last_name,
            'email', u.email
          ) as user
        FROM ${this.tableName} o
        JOIN users u ON o.user_id = u.id
        ORDER BY o.created_at DESC
        LIMIT $1
      `;

      const result = await this.db.query(query, [limit]);
      return result.rows;
    } catch (error) {
      logger.error('Error getting recent orders:', error);
      throw error;
    }
  }

  /**
   * Get order statistics
   * @param {Object} filters - Filter options (user_id, start_date, end_date)
   * @returns {Promise<Object>} Order statistics
   */
  async getStatistics(filters = {}) {
    try {
      let whereConditions = [];
      const values = [];
      let paramIndex = 1;

      if (filters.user_id) {
        whereConditions.push(`user_id = $${paramIndex}`);
        values.push(filters.user_id);
        paramIndex++;
      }

      if (filters.start_date) {
        whereConditions.push(`created_at >= $${paramIndex}`);
        values.push(filters.start_date);
        paramIndex++;
      }

      if (filters.end_date) {
        whereConditions.push(`created_at <= $${paramIndex}`);
        values.push(filters.end_date);
        paramIndex++;
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      const query = `
        SELECT 
          COUNT(*) as total_orders,
          COUNT(*) FILTER (WHERE status = 'pending') as pending_orders,
          COUNT(*) FILTER (WHERE status = 'confirmed') as confirmed_orders,
          COUNT(*) FILTER (WHERE status = 'processing') as processing_orders,
          COUNT(*) FILTER (WHERE status = 'shipped') as shipped_orders,
          COUNT(*) FILTER (WHERE status = 'delivered') as delivered_orders,
          COUNT(*) FILTER (WHERE status = 'cancelled') as cancelled_orders,
          COUNT(*) FILTER (WHERE payment_status = 'paid') as paid_orders,
          SUM(total) FILTER (WHERE payment_status = 'paid') as total_revenue,
          AVG(total) as average_order_value
        FROM ${this.tableName}
        ${whereClause}
      `;

      const result = await this.db.query(query, values);
      return result.rows[0];
    } catch (error) {
      logger.error('Error getting order statistics:', error);
      throw error;
    }
  }

  /**
   * Get sales by date range
   * @param {string} startDate - Start date
   * @param {string} endDate - End date
   * @returns {Promise<Array>} Daily sales data
   */
  async getSalesByDateRange(startDate, endDate) {
    try {
      const query = `
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as order_count,
          SUM(total) as revenue,
          AVG(total) as average_value
        FROM ${this.tableName}
        WHERE created_at >= $1 
          AND created_at <= $2
          AND payment_status = 'paid'
        GROUP BY DATE(created_at)
        ORDER BY date DESC
      `;

      const result = await this.db.query(query, [startDate, endDate]);
      return result.rows;
    } catch (error) {
      logger.error('Error getting sales by date range:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new OrderRepository();
