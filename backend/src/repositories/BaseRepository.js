/**
 * Base Repository
 * Generic repository with common CRUD operations
 * All domain repositories extend this class to avoid code duplication
 * 
 * @module repositories/BaseRepository
 * @author VisionCare Pro Team
 */

import Database from '../config/database.js';
import logger from '../utils/logger.js';
import { NotFoundError, DatabaseError } from '../utils/errors.js';

/**
 * Base Repository Class
 * Provides generic CRUD operations for all repositories
 * 
 * @class BaseRepository
 */
class BaseRepository {
  /**
   * Constructor
   * @param {string} tableName - Name of the database table
   */
  constructor(tableName) {
    this.tableName = tableName;
    this.db = Database;
  }

  /**
   * Find record by ID
   * @param {string} id - Record ID
   * @param {Object} options - Query options
   * @returns {Promise<Object|null>} Record or null if not found
   */
  async findById(id, options = {}) {
    try {
      const { select = '*', throwIfNotFound = false } = options;

      const query = `SELECT ${select} FROM ${this.tableName} WHERE id = $1`;
      const result = await this.db.query(query, [id]);

      if (result.rows.length === 0) {
        if (throwIfNotFound) {
          throw new NotFoundError(`${this.tableName} with ID ${id} not found`);
        }
        return null;
      }

      return result.rows[0];
    } catch (error) {
      logger.error(`Error finding ${this.tableName} by ID:`, error);
      throw error;
    }
  }

  /**
   * Find one record by criteria
   * @param {Object} criteria - Search criteria (column: value pairs)
   * @param {Object} options - Query options
   * @returns {Promise<Object|null>} Record or null if not found
   */
  async findOne(criteria, options = {}) {
    try {
      const { select = '*', throwIfNotFound = false } = options;

      const { whereClause, values } = this.buildWhereClause(criteria);
      const query = `SELECT ${select} FROM ${this.tableName} ${whereClause} LIMIT 1`;

      const result = await this.db.query(query, values);

      if (result.rows.length === 0) {
        if (throwIfNotFound) {
          throw new NotFoundError(`${this.tableName} not found`);
        }
        return null;
      }

      return result.rows[0];
    } catch (error) {
      logger.error(`Error finding ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * Find all records matching criteria
   * @param {Object} criteria - Search criteria
   * @param {Object} options - Query options (select, orderBy, limit, offset)
   * @returns {Promise<Array>} Array of records
   */
  async findAll(criteria = {}, options = {}) {
    try {
      const {
        select = '*',
        orderBy = 'created_at',
        orderDirection = 'DESC',
        limit,
        offset,
      } = options;

      const { whereClause, values } = this.buildWhereClause(criteria);
      
      let query = `SELECT ${select} FROM ${this.tableName} ${whereClause}`;
      query += ` ORDER BY ${orderBy} ${orderDirection}`;

      if (limit) {
        query += ` LIMIT ${limit}`;
      }

      if (offset) {
        query += ` OFFSET ${offset}`;
      }

      const result = await this.db.query(query, values);
      return result.rows;
    } catch (error) {
      logger.error(`Error finding all ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * Find with pagination
   * @param {Object} criteria - Search criteria
   * @param {Object} pagination - Pagination options (page, limit, sortBy, sortOrder)
   * @returns {Promise<Object>} Paginated results with metadata
   */
  async findWithPagination(criteria = {}, pagination = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        sortBy = 'created_at',
        sortOrder = 'DESC',
      } = pagination;

      const offset = (page - 1) * limit;

      // Get total count
      const totalCount = await this.count(criteria);

      // Get records
      const records = await this.findAll(criteria, {
        orderBy: sortBy,
        orderDirection: sortOrder,
        limit,
        offset,
      });

      return {
        data: records,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasMore: page * limit < totalCount,
        },
      };
    } catch (error) {
      logger.error(`Error finding ${this.tableName} with pagination:`, error);
      throw error;
    }
  }

  /**
   * Create new record
   * @param {Object} data - Record data
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Created record
   */
  async create(data, options = {}) {
    try {
      const { returning = '*' } = options;

      const columns = Object.keys(data);
      const values = Object.values(data);
      const placeholders = columns.map((_, index) => `$${index + 1}`);

      const query = `
        INSERT INTO ${this.tableName} (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING ${returning}
      `;

      const result = await this.db.query(query, values);
      
      logger.info(`Created ${this.tableName}:`, { id: result.rows[0].id });
      return result.rows[0];
    } catch (error) {
      logger.error(`Error creating ${this.tableName}:`, error);
      
      if (error.code === '23505') {
        throw new DatabaseError('Record already exists', { constraint: error.constraint });
      }
      
      throw error;
    }
  }

  /**
   * Update record by ID
   * @param {string} id - Record ID
   * @param {Object} data - Update data
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Updated record
   */
  async update(id, data, options = {}) {
    try {
      const { returning = '*', throwIfNotFound = true } = options;

      // Remove undefined values
      const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== undefined)
      );

      if (Object.keys(cleanData).length === 0) {
        throw new Error('No data provided for update');
      }

      const columns = Object.keys(cleanData);
      const values = Object.values(cleanData);
      const setClause = columns.map((col, index) => `${col} = $${index + 2}`).join(', ');

      const query = `
        UPDATE ${this.tableName}
        SET ${setClause}
        WHERE id = $1
        RETURNING ${returning}
      `;

      const result = await this.db.query(query, [id, ...values]);

      if (result.rows.length === 0) {
        if (throwIfNotFound) {
          throw new NotFoundError(`${this.tableName} with ID ${id} not found`);
        }
        return null;
      }

      logger.info(`Updated ${this.tableName}:`, { id });
      return result.rows[0];
    } catch (error) {
      logger.error(`Error updating ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * Update records matching criteria
   * @param {Object} criteria - Search criteria
   * @param {Object} data - Update data
   * @returns {Promise<number>} Number of records updated
   */
  async updateMany(criteria, data) {
    try {
      const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== undefined)
      );

      if (Object.keys(cleanData).length === 0) {
        throw new Error('No data provided for update');
      }

      const { whereClause, values: whereValues } = this.buildWhereClause(criteria);

      const columns = Object.keys(cleanData);
      const updateValues = Object.values(cleanData);
      const setClause = columns
        .map((col, index) => `${col} = $${index + 1}`)
        .join(', ');

      const query = `
        UPDATE ${this.tableName}
        SET ${setClause}
        ${whereClause}
      `.trim();

      const result = await this.db.query(query, [...updateValues, ...whereValues]);

      logger.info(`Updated ${result.rowCount} ${this.tableName} records`);
      return result.rowCount;
    } catch (error) {
      logger.error(`Error updating many ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * Delete record by ID
   * @param {string} id - Record ID
   * @param {Object} options - Query options
   * @returns {Promise<boolean>} True if deleted, false if not found
   */
  async delete(id, options = {}) {
    try {
      const { throwIfNotFound = true } = options;

      const query = `DELETE FROM ${this.tableName} WHERE id = $1`;
      const result = await this.db.query(query, [id]);

      if (result.rowCount === 0) {
        if (throwIfNotFound) {
          throw new NotFoundError(`${this.tableName} with ID ${id} not found`);
        }
        return false;
      }

      logger.info(`Deleted ${this.tableName}:`, { id });
      return true;
    } catch (error) {
      logger.error(`Error deleting ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * Soft delete record by ID (sets is_active or deleted_at)
   * @param {string} id - Record ID
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Updated record
   */
  async softDelete(id, options = {}) {
    try {
      const { field = 'is_active', value = false } = options;

      const data = { [field]: value };
      if (field === 'deleted_at') {
        data.deleted_at = new Date().toISOString();
      }

      return await this.update(id, data, options);
    } catch (error) {
      logger.error(`Error soft deleting ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * Count records matching criteria
   * @param {Object} criteria - Search criteria
   * @returns {Promise<number>} Count of records
   */
  async count(criteria = {}) {
    try {
      const { whereClause, values } = this.buildWhereClause(criteria);
      const query = `SELECT COUNT(*) FROM ${this.tableName} ${whereClause}`;

      const result = await this.db.query(query, values);
      return parseInt(result.rows[0].count);
    } catch (error) {
      logger.error(`Error counting ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * Check if record exists
   * @param {Object} criteria - Search criteria
   * @returns {Promise<boolean>} True if exists, false otherwise
   */
  async exists(criteria) {
    try {
      const count = await this.count(criteria);
      return count > 0;
    } catch (error) {
      logger.error(`Error checking ${this.tableName} exists:`, error);
      throw error;
    }
  }

  /**
   * Execute raw SQL query
   * @param {string} query - SQL query
   * @param {Array} values - Query parameters
   * @returns {Promise<Object>} Query result
   */
  async raw(query, values = []) {
    try {
      return await this.db.query(query, values);
    } catch (error) {
      logger.error(`Error executing raw query on ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * Build WHERE clause from criteria object
   * @param {Object} criteria - Search criteria
   * @returns {Object} WHERE clause and values array
   * @private
   */
  buildWhereClause(criteria) {
    const conditions = [];
    const values = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(criteria)) {
      if (value === null) {
        conditions.push(`${key} IS NULL`);
      } else if (value === undefined) {
        continue;
      } else if (Array.isArray(value)) {
        // IN clause
        const placeholders = value.map(() => `$${paramIndex++}`).join(', ');
        conditions.push(`${key} IN (${placeholders})`);
        values.push(...value);
      } else if (typeof value === 'object' && value.operator) {
        // Custom operators (e.g., { operator: '>=', value: 100 })
        conditions.push(`${key} ${value.operator} $${paramIndex++}`);
        values.push(value.value);
      } else {
        conditions.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { whereClause, values };
  }

  /**
   * Execute operations in transaction
   * @param {Function} callback - Transaction callback
   * @returns {Promise<any>} Transaction result
   */
  async transaction(callback) {
    return await this.db.transaction(callback);
  }
}

export default BaseRepository;
