/**
 * Database Configuration and Connection Pool
 * Implements PostgreSQL connection with connection pooling
 * 
 * @module config/database
 * @author VisionCare Pro Team
 */

import pg from 'pg';
import config from './environment.js';
import logger from '../utils/logger.js';

const { Pool } = pg;

/**
 * PostgreSQL Connection Pool
 * Manages database connections efficiently with pooling
 */
class Database {
  constructor() {
    this.pool = null;
    this.isConnected = false;
  }

  /**
   * Initialize database connection pool
   * @returns {Promise<Pool>} PostgreSQL connection pool
   */
  async connect() {
    if (this.pool) {
      return this.pool;
    }

    try {
      this.pool = new Pool({
        connectionString: config.database.url,
        host: config.database.host,
        port: config.database.port,
        database: config.database.name,
        user: config.database.user,
        password: config.database.password,
        min: config.database.pool.min,
        max: config.database.pool.max,
        connectionTimeoutMillis: config.database.connectionTimeout,
        idleTimeoutMillis: 30000,
        options: `-c search_path=${config.database.schema},public`,
        ssl: config.isProduction()
          ? {
              rejectUnauthorized: false,
            }
          : false,
      });

      // Test connection
      const client = await this.pool.connect();
      await client.query('SELECT NOW()');
      client.release();

      this.isConnected = true;
      logger.info(`✅ Database connected successfully (schema: ${config.database.schema})`);

      // Handle pool errors
      this.pool.on('error', (err) => {
        logger.error('Unexpected database error:', err);
        this.isConnected = false;
      });

      return this.pool;
    } catch (error) {
      logger.error('❌ Database connection failed:', error);
      throw error;
    }
  }

  /**
   * Execute a query
   * @param {string} text - SQL query text
   * @param {Array} params - Query parameters
   * @returns {Promise<Object>} Query result
   */
  async query(text, params) {
    if (!this.pool) {
      throw new Error('Database not initialized. Call connect() first.');
    }

    const start = Date.now();
    try {
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;

      if (config.isDevelopment()) {
        logger.debug('Executed query', { text, duration, rows: result.rowCount });
      }

      return result;
    } catch (error) {
      logger.error('Query error:', { text, error: error.message });
      throw error;
    }
  }

  /**
   * Get a client from the pool for transactions
   * @returns {Promise<PoolClient>} Database client
   */
  async getClient() {
    if (!this.pool) {
      throw new Error('Database not initialized. Call connect() first.');
    }
    return this.pool.connect();
  }

  /**
   * Execute queries in a transaction
   * @param {Function} callback - Function containing queries to execute
   * @returns {Promise<any>} Transaction result
   */
  async transaction(callback) {
    const client = await this.getClient();

    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Close database connection pool
   * @returns {Promise<void>}
   */
  async disconnect() {
    if (this.pool) {
      await this.pool.end();
      this.isConnected = false;
      logger.info('Database disconnected');
    }
  }

  /**
   * Check if database is healthy
   * @returns {Promise<boolean>} Health status
   */
  async healthCheck() {
    try {
      const result = await this.query('SELECT 1 as health');
      return result.rows[0].health === 1;
    } catch (error) {
      logger.error('Database health check failed:', error);
      return false;
    }
  }
}

// Export singleton instance
const database = new Database();
export default database;
