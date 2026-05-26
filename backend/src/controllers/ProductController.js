/**
 * Product Controller
 * Handles HTTP requests for product operations
 * 
 * @module controllers/ProductController
 * @author VisionCare Pro Team
 */

import ProductService from '../services/ProductService.js';
import { successResponse } from '../utils/response.js';
import { asyncHandler } from '../middleware/errorHandler.js';

/**
 * Product Controller Class
 */
class ProductController {
  /**
   * Get product by ID
   * @route GET /api/products/:productId
   * @access Public
   */
  getProductById = asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const product = await ProductService.getProductById(productId);

    res.json(successResponse('Product retrieved successfully', product));
  });

  /**
   * Get product by SKU
   * @route GET /api/products/sku/:sku
   * @access Public
   */
  getProductBySku = asyncHandler(async (req, res) => {
    const { sku } = req.params;
    const product = await ProductService.getProductBySku(sku);

    res.json(successResponse('Product retrieved successfully', product));
  });

  /**
   * Create product
   * @route POST /api/products
   * @access Private (Admin only)
   */
  createProduct = asyncHandler(async (req, res) => {
    const product = await ProductService.createProduct(req.body);

    res.status(201).json(successResponse('Product created successfully', product));
  });

  /**
   * Update product
   * @route PUT /api/products/:productId
   * @access Private (Admin only)
   */
  updateProduct = asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const product = await ProductService.updateProduct(productId, req.body);

    res.json(successResponse('Product updated successfully', product));
  });

  /**
   * Delete product
   * @route DELETE /api/products/:productId
   * @access Private (Admin only)
   */
  deleteProduct = asyncHandler(async (req, res) => {
    const { productId } = req.params;
    await ProductService.deleteProduct(productId);

    res.json(successResponse('Product deleted successfully'));
  });

  /**
   * Search products
   * @route GET /api/products
   * @access Public
   */
  searchProducts = asyncHandler(async (req, res) => {
    const {
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      inStock,
      isFeatured,
      page,
      limit,
      sortBy,
      sortOrder,
    } = req.query;

    const filters = { search, category, brand };
    if (minPrice) filters.minPrice = parseFloat(minPrice);
    if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
    if (inStock !== undefined) filters.inStock = inStock === 'true';
    if (isFeatured !== undefined) filters.isFeatured = isFeatured === 'true';

    const pagination = {
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 12,
      sortBy: sortBy || 'created_at',
      sortOrder: sortOrder || 'DESC',
    };

    const result = await ProductService.searchProducts(filters, pagination);

    res.json(successResponse('Products retrieved successfully', result));
  });

  /**
   * Get product categories
   * @route GET /api/products/categories
   * @access Public
   */
  getCategories = asyncHandler(async (req, res) => {
    const categories = await ProductService.getCategories();

    res.json(successResponse('Categories retrieved successfully', categories));
  });

  /**
   * Get product brands
   * @route GET /api/products/brands
   * @access Public
   */
  getBrands = asyncHandler(async (req, res) => {
    const brands = await ProductService.getBrands();

    res.json(successResponse('Brands retrieved successfully', brands));
  });

  /**
   * Update product stock
   * @route PUT /api/products/:productId/stock
   * @access Private (Admin only)
   */
  updateStock = asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const { quantity } = req.body;
    const product = await ProductService.updateStock(productId, quantity);

    res.json(successResponse('Stock updated successfully', product));
  });

  /**
   * Check product stock
   * @route GET /api/products/:productId/stock-check
   * @access Public
   */
  checkStock = asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const { quantity } = req.query;
    const isAvailable = await ProductService.checkStock(productId, parseInt(quantity, 10));

    res.json(
      successResponse('Stock checked successfully', {
        productId,
        quantity: parseInt(quantity, 10),
        isAvailable,
      })
    );
  });

  /**
   * Get featured products
   * @route GET /api/products/featured
   * @access Public
   */
  getFeaturedProducts = asyncHandler(async (req, res) => {
    const { limit } = req.query;
    const products = await ProductService.getFeaturedProducts(limit ? parseInt(limit, 10) : 10);

    res.json(successResponse('Featured products retrieved successfully', products));
  });

  /**
   * Get related products
   * @route GET /api/products/:productId/related
   * @access Public
   */
  getRelatedProducts = asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const { limit } = req.query;
    const products = await ProductService.getRelatedProducts(productId, limit ? parseInt(limit, 10) : 5);

    res.json(successResponse('Related products retrieved successfully', products));
  });

  /**
   * Get low stock products
   * @route GET /api/products/low-stock
   * @access Private (Admin only)
   */
  getLowStockProducts = asyncHandler(async (req, res) => {
    const { threshold } = req.query;
    const products = await ProductService.getLowStockProducts(threshold ? parseInt(threshold, 10) : 10);

    res.json(successResponse('Low stock products retrieved successfully', products));
  });

  /**
   * Get product statistics
   * @route GET /api/products/statistics
   * @access Private (Admin only)
   */
  getStatistics = asyncHandler(async (req, res) => {
    const stats = await ProductService.getStatistics();

    res.json(successResponse('Statistics retrieved successfully', stats));
  });
}

// Export singleton instance
export default new ProductController();
