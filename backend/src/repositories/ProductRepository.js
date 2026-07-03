/**
 * Product Repository
 * Handles database operations for products (E-commerce)
 * 
 * @module repositories/ProductRepository
 * @author VisionCare Pro Team
 */

import BaseRepository from './BaseRepository.js';
import logger from '../utils/logger.js';
import { NotFoundError } from '../utils/errors.js';

/**
 * Product Repository Class
 */
class ProductRepository extends BaseRepository {
  constructor() {
    super('products');
  }

  /**
   * Find product by SKU
   * @param {string} sku - Product SKU
   * @returns {Promise<Object|null>} Product object
   */
  async findBySku(sku) {
    try {
      return await this.findOne({ sku });
    } catch (error) {
      logger.error('Error finding product by SKU:', error);
      throw error;
    }
  }

  /**
   * Search products with filters
   * @param {Object} filters - Search filters
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated products
   */
  async searchProducts(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 12 } = pagination;
      const offset = (page - 1) * limit;

      let whereConditions = ['is_active = true'];
      const values = [];
      let paramIndex = 1;

      if (filters.category) {
        whereConditions.push(`category = $${paramIndex}`);
        values.push(filters.category);
        paramIndex++;
      }

      if (filters.brand) {
        whereConditions.push(`brand = $${paramIndex}`);
        values.push(filters.brand);
        paramIndex++;
      }

      if (filters.minPrice !== undefined) {
        whereConditions.push(`price >= $${paramIndex}`);
        values.push(filters.minPrice);
        paramIndex++;
      }

      if (filters.maxPrice !== undefined) {
        whereConditions.push(`price <= $${paramIndex}`);
        values.push(filters.maxPrice);
        paramIndex++;
      }

      if (filters.inStock) {
        whereConditions.push(`stock > 0`);
      }

      if (filters.prescriptionRequired !== undefined) {
        whereConditions.push(`prescription_required = $${paramIndex}`);
        values.push(filters.prescriptionRequired);
        paramIndex++;
      }

      if (filters.search) {
        whereConditions.push(`(name ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`);
        values.push(`%${filters.search}%`);
        paramIndex++;
      }

      if (filters.tags && filters.tags.length > 0) {
        whereConditions.push(`tags && $${paramIndex}`);
        values.push(filters.tags);
        paramIndex++;
      }

      const whereClause = `WHERE ${whereConditions.join(' AND ')}`;

      // Determine sort order
      let orderClause = 'ORDER BY created_at DESC';
      if (filters.sortBy === 'price_low') {
        orderClause = 'ORDER BY price ASC';
      } else if (filters.sortBy === 'price_high') {
        orderClause = 'ORDER BY price DESC';
      } else if (filters.sortBy === 'rating') {
        orderClause = 'ORDER BY rating DESC, total_reviews DESC';
      } else if (filters.sortBy === 'popular') {
        orderClause = 'ORDER BY total_sold DESC';
      }

      const query = `
        SELECT 
          id, name, description, category, brand, sku, price, 
          compare_at_price, stock, images, prescription_required, 
          rating, total_reviews, total_sold, created_at
        FROM ${this.tableName}
        ${whereClause}
        ${orderClause}
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

      values.push(limit, offset);

      const countQuery = `
        SELECT COUNT(*)
        FROM ${this.tableName}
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
      logger.error('Error searching products:', error);
      throw error;
    }
  }

  /**
   * Get product categories
   * @returns {Promise<Array>} List of categories with product counts
   */
  async getCategories() {
    try {
      const query = `
        SELECT 
          category,
          COUNT(*) as product_count
        FROM ${this.tableName}
        WHERE is_active = true
        GROUP BY category
        ORDER BY category
      `;

      const result = await this.db.query(query);
      return result.rows;
    } catch (error) {
      logger.error('Error getting product categories:', error);
      throw error;
    }
  }

  /**
   * Get product brands
   * @returns {Promise<Array>} List of brands with product counts
   */
  async getBrands() {
    try {
      const query = `
        SELECT 
          brand,
          COUNT(*) as product_count
        FROM ${this.tableName}
        WHERE is_active = true AND brand IS NOT NULL
        GROUP BY brand
        ORDER BY brand
      `;

      const result = await this.db.query(query);
      return result.rows;
    } catch (error) {
      logger.error('Error getting product brands:', error);
      throw error;
    }
  }

  /**
   * Update product stock
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to add/subtract (negative to decrease)
   * @returns {Promise<Object>} Updated product
   */
  async updateStock(productId, quantity) {
    try {
      const query = `
        UPDATE ${this.tableName}
        SET stock = stock + $2
        WHERE id = $1
        RETURNING *
      `;

      const result = await this.db.query(query, [productId, quantity]);

      if (result.rows.length === 0) {
        throw new NotFoundError('Product not found');
      }

      logger.info('Updated product stock:', { productId, quantity });
      return result.rows[0];
    } catch (error) {
      logger.error('Error updating product stock:', error);
      throw error;
    }
  }

  /**
   * Check product stock availability
   * @param {string} productId - Product ID
   * @param {number} quantity - Required quantity
   * @returns {Promise<boolean>} True if available
   */
  async checkStock(productId, quantity) {
    try {
      const query = `
        SELECT stock
        FROM ${this.tableName}
        WHERE id = $1 AND is_active = true
      `;

      const result = await this.db.query(query, [productId]);

      if (result.rows.length === 0) {
        return false;
      }

      return result.rows[0].stock >= quantity;
    } catch (error) {
      logger.error('Error checking product stock:', error);
      throw error;
    }
  }

  /**
   * Update product rating
   * @param {string} productId - Product ID
   * @param {number} newRating - New average rating
   * @param {number} newReviewCount - New review count
   * @returns {Promise<Object>} Updated product
   */
  async updateRating(productId, newRating, newReviewCount) {
    try {
      return await this.update(productId, {
        rating: newRating,
        total_reviews: newReviewCount,
      });
    } catch (error) {
      logger.error('Error updating product rating:', error);
      throw error;
    }
  }

  /**
   * Increment product sold count
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity sold
   * @returns {Promise<void>}
   */
  async incrementSoldCount(productId, quantity) {
    try {
      const query = `
        UPDATE ${this.tableName}
        SET total_sold = total_sold + $2
        WHERE id = $1
      `;

      await this.db.query(query, [productId, quantity]);
      logger.info('Incremented product sold count:', { productId, quantity });
    } catch (error) {
      logger.error('Error incrementing product sold count:', error);
      throw error;
    }
  }

  /**
   * Get low stock products
   * @returns {Promise<Array>} Products with low stock
   */
  async getLowStock() {
    try {
      const query = `
        SELECT *
        FROM ${this.tableName}
        WHERE stock <= low_stock_threshold 
          AND is_active = true
        ORDER BY stock ASC
      `;

      const result = await this.db.query(query);
      return result.rows;
    } catch (error) {
      logger.error('Error getting low stock products:', error);
      throw error;
    }
  }

  /**
   * Get featured/popular products
   * @param {number} limit - Number of products to return
   * @returns {Promise<Array>} Popular products
   */
  async getFeatured(limit = 8) {
    try {
      const query = `
        SELECT *
        FROM ${this.tableName}
        WHERE is_active = true AND stock > 0
        ORDER BY total_sold DESC, rating DESC
        LIMIT $1
      `;

      const result = await this.db.query(query, [limit]);
      return result.rows;
    } catch (error) {
      logger.error('Error getting featured products:', error);
      throw error;
    }
  }

  /**
   * Get related products
   * @param {string} productId - Product ID
   * @param {number} limit - Number of products to return
   * @returns {Promise<Array>} Related products
   */
  async getRelated(productId, limit = 4) {
    try {
      const product = await this.findById(productId);
      
      if (!product) {
        throw new NotFoundError('Product not found');
      }

      const query = `
        SELECT *
        FROM ${this.tableName}
        WHERE id != $1 
          AND category = $2
          AND is_active = true
          AND stock > 0
        ORDER BY rating DESC, total_sold DESC
        LIMIT $3
      `;

      const result = await this.db.query(query, [productId, product.category, limit]);
      return result.rows;
    } catch (error) {
      logger.error('Error getting related products:', error);
      throw error;
    }
  }

  /**
   * Get product statistics
   * @returns {Promise<Object>} Product statistics
   */
  async getStatistics() {
    try {
      const query = `
        SELECT 
          COUNT(*) as total_products,
          COUNT(*) FILTER (WHERE is_active = true) as active_products,
          COUNT(*) FILTER (WHERE stock > 0) as in_stock_products,
          COUNT(*) FILTER (WHERE stock <= low_stock_threshold) as low_stock_products,
          COUNT(*) FILTER (WHERE prescription_required = true) as prescription_products,
          SUM(stock) as total_stock_value,
          AVG(price) as average_price
        FROM ${this.tableName}
      `;

      const result = await this.db.query(query);
      return result.rows[0];
    } catch (error) {
      logger.error('Error getting product statistics:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new ProductRepository();
