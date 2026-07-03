/**
 * Product Routes
 * Defines routes for product operations
 * 
 * @module routes/productRoutes
 * @author VisionCare Pro Team
 */

import express from 'express';
import ProductController from '../controllers/ProductController.js';
import { authenticate } from '../middleware/authentication.js';
import { requireAdmin } from '../middleware/authorization.js';
import { validateBody, validateParams } from '../middleware/validation.js';
import { productValidation, commonValidation } from '../utils/validators.js';
import { apiLimiter, searchLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * @route   GET /api/products/categories
 * @desc    Get product categories
 * @access  Public
 */
router.get('/categories', apiLimiter, ProductController.getCategories);

/**
 * @route   GET /api/products/brands
 * @desc    Get product brands
 * @access  Public
 */
router.get('/brands', apiLimiter, ProductController.getBrands);

/**
 * @route   GET /api/products/featured
 * @desc    Get featured products
 * @access  Public
 */
router.get('/featured', apiLimiter, ProductController.getFeaturedProducts);

/**
 * @route   GET /api/products/low-stock
 * @desc    Get low stock products
 * @access  Private (Admin only)
 */
router.get('/low-stock', authenticate, requireAdmin, ProductController.getLowStockProducts);

/**
 * @route   GET /api/products/statistics
 * @desc    Get product statistics
 * @access  Private (Admin only)
 */
router.get('/statistics', authenticate, requireAdmin, ProductController.getStatistics);

/**
 * @route   GET /api/products
 * @desc    Search products
 * @access  Public
 */
router.get('/', searchLimiter, ProductController.searchProducts);

/**
 * @route   POST /api/products
 * @desc    Create product
 * @access  Private (Admin only)
 */
router.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(productValidation.createProduct),
  ProductController.createProduct
);

/**
 * @route   GET /api/products/sku/:sku
 * @desc    Get product by SKU
 * @access  Public
 */
router.get('/sku/:sku', apiLimiter, ProductController.getProductBySku);

/**
 * @route   GET /api/products/:productId
 * @desc    Get product by ID
 * @access  Public
 */
router.get(
  '/:productId',
  validateParams(commonValidation.idParam('productId')),
  ProductController.getProductById
);

/**
 * @route   PUT /api/products/:productId
 * @desc    Update product
 * @access  Private (Admin only)
 */
router.put(
  '/:productId',
  authenticate,
  requireAdmin,
  validateParams(commonValidation.idParam('productId')),
  validateBody(productValidation.updateProduct),
  ProductController.updateProduct
);

/**
 * @route   DELETE /api/products/:productId
 * @desc    Delete product
 * @access  Private (Admin only)
 */
router.delete(
  '/:productId',
  authenticate,
  requireAdmin,
  validateParams(commonValidation.idParam('productId')),
  ProductController.deleteProduct
);

/**
 * @route   PUT /api/products/:productId/stock
 * @desc    Update product stock
 * @access  Private (Admin only)
 */
router.put(
  '/:productId/stock',
  authenticate,
  requireAdmin,
  validateParams(commonValidation.idParam('productId')),
  validateBody(productValidation.updateStock),
  ProductController.updateStock
);

/**
 * @route   GET /api/products/:productId/stock-check
 * @desc    Check product stock
 * @access  Public
 */
router.get(
  '/:productId/stock-check',
  validateParams(commonValidation.idParam('productId')),
  ProductController.checkStock
);

/**
 * @route   GET /api/products/:productId/related
 * @desc    Get related products
 * @access  Public
 */
router.get(
  '/:productId/related',
  validateParams(commonValidation.idParam('productId')),
  ProductController.getRelatedProducts
);

export default router;
