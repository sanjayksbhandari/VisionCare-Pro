/**
 * Product Service
 * Handles business logic for product operations
 * 
 * @module services/ProductService
 * @author VisionCare Pro Team
 */

import ProductRepository from '../repositories/ProductRepository.js';
import Cache from '../config/cache.js';
import logger from '../utils/logger.js';
import { NotFoundError, ValidationError, ConflictError } from '../utils/errors.js';
import { CACHE_TTL } from '../utils/constants.js';

/**
 * Product Service Class
 */
class ProductService {
  /**
   * Get product by ID
   * @param {string} productId - Product ID
   * @returns {Promise<Object>} Product object
   */
  async getProductById(productId) {
    try {
      const cacheKey = `product:${productId}`;
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const product = await ProductRepository.findById(productId);

      if (!product) {
        throw new NotFoundError('Product not found');
      }

      await Cache.set(cacheKey, JSON.stringify(product), CACHE_TTL.LONG);

      return product;
    } catch (error) {
      logger.error('Get product error:', error);
      throw error;
    }
  }

  /**
   * Get product by SKU
   * @param {string} sku - Product SKU
   * @returns {Promise<Object>} Product object
   */
  async getProductBySku(sku) {
    try {
      const product = await ProductRepository.findBySku(sku);

      if (!product) {
        throw new NotFoundError('Product not found');
      }

      return product;
    } catch (error) {
      logger.error('Get product by SKU error:', error);
      throw error;
    }
  }

  /**
   * Create product
   * @param {Object} productData - Product data
   * @returns {Promise<Object>} Created product
   */
  async createProduct(productData) {
    try {
      const { sku } = productData;

      // Check if SKU already exists
      const existingProduct = await ProductRepository.findBySku(sku);

      if (existingProduct) {
        throw new ConflictError('Product with this SKU already exists');
      }

      const product = await ProductRepository.create(productData);

      logger.info('Product created:', { productId: product.id, sku });

      // Clear category cache
      await Cache.del('products:categories');

      return product;
    } catch (error) {
      logger.error('Create product error:', error);
      throw error;
    }
  }

  /**
   * Update product
   * @param {string} productId - Product ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated product
   */
  async updateProduct(productId, updateData) {
    try {
      const product = await ProductRepository.findById(productId);

      if (!product) {
        throw new NotFoundError('Product not found');
      }

      // If updating SKU, check for conflicts
      if (updateData.sku && updateData.sku !== product.sku) {
        const existingProduct = await ProductRepository.findBySku(updateData.sku);
        if (existingProduct) {
          throw new ConflictError('Product with this SKU already exists');
        }
      }

      const updatedProduct = await ProductRepository.update(productId, updateData);

      // Clear cache
      await Cache.del(`product:${productId}`);

      logger.info('Product updated:', { productId });

      return updatedProduct;
    } catch (error) {
      logger.error('Update product error:', error);
      throw error;
    }
  }

  /**
   * Delete product
   * @param {string} productId - Product ID
   * @returns {Promise<void>}
   */
  async deleteProduct(productId) {
    try {
      await ProductRepository.softDelete(productId);

      // Clear cache
      await Cache.del(`product:${productId}`);

      logger.info('Product deleted:', { productId });
    } catch (error) {
      logger.error('Delete product error:', error);
      throw error;
    }
  }

  /**
   * Search products
   * @param {Object} filters - Search filters
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated products
   */
  async searchProducts(filters = {}, pagination = {}) {
    try {
      const result = await ProductRepository.searchProducts(filters, pagination);
      return result;
    } catch (error) {
      logger.error('Search products error:', error);
      throw error;
    }
  }

  /**
   * Get product categories
   * @returns {Promise<Array>} Categories
   */
  async getCategories() {
    try {
      const cacheKey = 'products:categories';
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const categories = await ProductRepository.getCategories();

      await Cache.set(cacheKey, JSON.stringify(categories), CACHE_TTL.LONG);

      return categories;
    } catch (error) {
      logger.error('Get categories error:', error);
      throw error;
    }
  }

  /**
   * Get product brands
   * @returns {Promise<Array>} Brands
   */
  async getBrands() {
    try {
      const cacheKey = 'products:brands';
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const brands = await ProductRepository.getBrands();

      await Cache.set(cacheKey, JSON.stringify(brands), CACHE_TTL.LONG);

      return brands;
    } catch (error) {
      logger.error('Get brands error:', error);
      throw error;
    }
  }

  /**
   * Update product stock
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to add/subtract
   * @returns {Promise<Object>} Updated product
   */
  async updateStock(productId, quantity) {
    try {
      const product = await ProductRepository.findById(productId);

      if (!product) {
        throw new NotFoundError('Product not found');
      }

      const newStock = product.stock_quantity + quantity;

      if (newStock < 0) {
        throw new ValidationError('Insufficient stock');
      }

      const updatedProduct = await ProductRepository.updateStock(productId, newStock);

      // Clear cache
      await Cache.del(`product:${productId}`);

      logger.info('Product stock updated:', { productId, oldStock: product.stock_quantity, newStock });

      return updatedProduct;
    } catch (error) {
      logger.error('Update stock error:', error);
      throw error;
    }
  }

  /**
   * Check product stock availability
   * @param {string} productId - Product ID
   * @param {number} quantity - Required quantity
   * @returns {Promise<boolean>} Stock availability
   */
  async checkStock(productId, quantity) {
    try {
      const isAvailable = await ProductRepository.checkStock(productId, quantity);
      return isAvailable;
    } catch (error) {
      logger.error('Check stock error:', error);
      throw error;
    }
  }

  /**
   * Get featured products
   * @param {number} limit - Number of products
   * @returns {Promise<Array>} Featured products
   */
  async getFeaturedProducts(limit = 10) {
    try {
      const cacheKey = `products:featured:${limit}`;
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const products = await ProductRepository.getFeatured(limit);

      await Cache.set(cacheKey, JSON.stringify(products), CACHE_TTL.MEDIUM);

      return products;
    } catch (error) {
      logger.error('Get featured products error:', error);
      throw error;
    }
  }

  /**
   * Get related products
   * @param {string} productId - Product ID
   * @param {number} limit - Number of products
   * @returns {Promise<Array>} Related products
   */
  async getRelatedProducts(productId, limit = 5) {
    try {
      const product = await ProductRepository.findById(productId);

      if (!product) {
        throw new NotFoundError('Product not found');
      }

      const relatedProducts = await ProductRepository.getRelated(productId, limit);

      return relatedProducts;
    } catch (error) {
      logger.error('Get related products error:', error);
      throw error;
    }
  }

  /**
   * Get low stock products
   * @param {number} threshold - Stock threshold
   * @returns {Promise<Array>} Low stock products
   */
  async getLowStockProducts(threshold = 10) {
    try {
      const products = await ProductRepository.getLowStock(threshold);
      return products;
    } catch (error) {
      logger.error('Get low stock products error:', error);
      throw error;
    }
  }

  /**
   * Get product statistics
   * @returns {Promise<Object>} Statistics
   */
  async getStatistics() {
    try {
      const cacheKey = 'products:statistics';
      const cached = await Cache.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const stats = await ProductRepository.getStatistics();

      await Cache.set(cacheKey, JSON.stringify(stats), CACHE_TTL.SHORT);

      return stats;
    } catch (error) {
      logger.error('Get product statistics error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new ProductService();
