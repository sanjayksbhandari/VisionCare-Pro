/**
 * Database Migration System
 * Handles database schema migrations
 * 
 * @module database/migrations
 * @author VisionCare Pro Team
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from '../config/database.js';
import config from '../config/environment.js';
import logger from '../utils/logger.js';

const LEGACY_PUBLIC_TABLES = [
  'audit_logs',
  'refresh_tokens',
  'password_reset_tokens',
  'email_verification_tokens',
  'notifications',
  'reviews',
  'order_items',
  'orders',
  'products',
  'medical_records',
  'medications',
  'prescriptions',
  'appointments',
  'doctor_availability',
  'doctor_qualifications',
  'doctors',
  'patients',
  'user_addresses',
  'users',
  'migrations',
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Migration Manager Class
 */
class MigrationManager {
  constructor() {
    this.db = Database;
    this.migrationsDir = path.join(__dirname, 'migrations');
  }

  /**
   * Ensure application schema exists and is usable by the DB user
   */
  async ensureSchema() {
    const { schema, user } = config.database;

    try {
      await this.db.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
      await this.db.query(`GRANT ALL ON SCHEMA ${schema} TO ${user}`);
      await this.db.query(`GRANT ALL ON SCHEMA ${schema} TO public`);
      logger.info(`Application schema ready: ${schema}`);
    } catch (error) {
      logger.error(`Failed to prepare schema ${schema}:`, error);
      throw error;
    }
  }

  /**
   * Remove tables created by earlier runs in the default public schema
   */
  async cleanupLegacyPublicTables() {
    for (const table of LEGACY_PUBLIC_TABLES) {
      await this.db.query(`DROP TABLE IF EXISTS public.${table} CASCADE`);
    }
  }

  /**
   * Initialize migrations table
   */
  async init() {
    try {
      await this.ensureSchema();

      await this.db.query(`
        CREATE TABLE IF NOT EXISTS migrations (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL UNIQUE,
          executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      logger.info('Migrations table initialized');
    } catch (error) {
      logger.error('Failed to initialize migrations table:', error);
      throw error;
    }
  }

  /**
   * Get executed migrations
   * @returns {Promise<string[]>} Array of executed migration names
   */
  async getExecutedMigrations() {
    try {
      const result = await this.db.query(
        'SELECT name FROM migrations ORDER BY executed_at ASC'
      );
      return result.rows.map((row) => row.name);
    } catch (error) {
      logger.error('Failed to get executed migrations:', error);
      throw error;
    }
  }

  /**
   * Get pending migrations
   * @returns {Promise<string[]>} Array of pending migration file names
   */
  async getPendingMigrations() {
    try {
      // Get all migration files
      const files = await fs.readdir(this.migrationsDir);
      const migrationFiles = files
        .filter((file) => file.endsWith('.sql') && !file.endsWith('.rollback.sql'))
        .sort();

      // Get executed migrations
      const executed = await this.getExecutedMigrations();

      // Filter out executed migrations
      return migrationFiles.filter((file) => !executed.includes(file));
    } catch (error) {
      logger.error('Failed to get pending migrations:', error);
      throw error;
    }
  }

  /**
   * Run a single migration
   * @param {string} filename - Migration filename
   */
  async runMigration(filename) {
    const filePath = path.join(this.migrationsDir, filename);

    try {
      logger.info(`Running migration: ${filename}`);

      // Read migration file
      const sql = await fs.readFile(filePath, 'utf-8');

      // Execute migration in transaction
      await this.db.transaction(async (client) => {
        // Execute migration SQL
        await client.query(sql);

        // Record migration
        await client.query('INSERT INTO migrations (name) VALUES ($1)', [filename]);
      });

      logger.info(`Migration completed: ${filename}`);
    } catch (error) {
      logger.error(`Migration failed: ${filename}`, error);
      throw error;
    }
  }

  /**
   * Run all pending migrations
   */
  async migrate() {
    try {
      await this.init();

      const pending = await this.getPendingMigrations();

      if (pending.length === 0) {
        logger.info('No pending migrations');
        return;
      }

      logger.info(`Found ${pending.length} pending migrations`);

      for (const migration of pending) {
        await this.runMigration(migration);
      }

      logger.info('All migrations completed successfully');
    } catch (error) {
      logger.error('Migration process failed:', error);
      throw error;
    }
  }

  /**
   * Rollback last migration
   * Note: This requires rollback SQL to be defined
   */
  async rollback() {
    try {
      const executed = await this.getExecutedMigrations();

      if (executed.length === 0) {
        logger.info('No migrations to rollback');
        return;
      }

      const lastMigration = executed[executed.length - 1];
      const rollbackFile = lastMigration.replace('.sql', '.rollback.sql');
      const rollbackPath = path.join(this.migrationsDir, rollbackFile);

      // Check if rollback file exists
      try {
        await fs.access(rollbackPath);
      } catch {
        logger.error(`Rollback file not found: ${rollbackFile}`);
        throw new Error('Rollback file not found');
      }

      logger.info(`Rolling back migration: ${lastMigration}`);

      // Read rollback SQL
      const sql = await fs.readFile(rollbackPath, 'utf-8');

      // Execute rollback in transaction
      await this.db.transaction(async (client) => {
        // Execute rollback SQL
        await client.query(sql);

        // Remove migration record
        await client.query('DELETE FROM migrations WHERE name = $1', [lastMigration]);
      });

      logger.info(`Rollback completed: ${lastMigration}`);
    } catch (error) {
      logger.error('Rollback failed:', error);
      throw error;
    }
  }

  /**
   * Reset database (drop all tables and re-run migrations)
   * WARNING: This will delete all data!
   */
  async reset() {
    try {
      logger.warn('Resetting database - all data will be lost!');

      const { schema, user } = config.database;

      await this.db.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      await this.db.query(`CREATE SCHEMA ${schema}`);
      await this.db.query(`GRANT ALL ON SCHEMA ${schema} TO ${user}`);
      await this.db.query(`GRANT ALL ON SCHEMA ${schema} TO public`);
      await this.cleanupLegacyPublicTables();

      logger.info(`Database reset completed for schema: ${schema}`);

      // Re-run migrations
      await this.migrate();
    } catch (error) {
      logger.error('Database reset failed:', error);
      throw error;
    }
  }

  /**
   * Get migration status
   */
  async status() {
    try {
      await this.init();

      const executed = await this.getExecutedMigrations();
      const pending = await this.getPendingMigrations();

      logger.info('Migration Status:');
      logger.info(`Executed: ${executed.length}`);
      logger.info(`Pending: ${pending.length}`);

      if (executed.length > 0) {
        logger.info('\nExecuted Migrations:');
        executed.forEach((m) => logger.info(`  ✓ ${m}`));
      }

      if (pending.length > 0) {
        logger.info('\nPending Migrations:');
        pending.forEach((m) => logger.info(`  ○ ${m}`));
      }

      return { executed, pending };
    } catch (error) {
      logger.error('Failed to get migration status:', error);
      throw error;
    }
  }

  /**
   * Create new migration file
   * @param {string} name - Migration name
   */
  async create(name) {
    try {
      const timestamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0];
      const filename = `${timestamp}_${name}.sql`;
      const filepath = path.join(this.migrationsDir, filename);
      const rollbackFilepath = path.join(this.migrationsDir, `${timestamp}_${name}.rollback.sql`);

      // Create migration file
      const template = `-- Migration: ${name}
-- Created: ${new Date().toISOString()}

-- Add your migration SQL here
`;

      await fs.writeFile(filepath, template);
      logger.info(`Created migration: ${filename}`);

      // Create rollback file
      const rollbackTemplate = `-- Rollback for: ${name}
-- Created: ${new Date().toISOString()}

-- Add your rollback SQL here
`;

      await fs.writeFile(rollbackFilepath, rollbackTemplate);
      logger.info(`Created rollback: ${filename.replace('.sql', '.rollback.sql')}`);

      return filename;
    } catch (error) {
      logger.error('Failed to create migration:', error);
      throw error;
    }
  }
}

// Export singleton instance
const migrationManager = new MigrationManager();
export default migrationManager;

// CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const command = process.argv[2];
  const arg = process.argv[3];

  (async () => {
    try {
      await Database.connect();

      switch (command) {
        case 'migrate':
          await migrationManager.migrate();
          break;
        case 'rollback':
          await migrationManager.rollback();
          break;
        case 'reset':
          await migrationManager.reset();
          break;
        case 'status':
          await migrationManager.status();
          break;
        case 'create':
          if (!arg) {
            logger.error('Please provide migration name: npm run migrate create <name>');
            process.exit(1);
          }
          await migrationManager.create(arg);
          break;
        default:
          logger.info('Available commands:');
          logger.info('  npm run migrate         - Run all pending migrations');
          logger.info('  npm run migrate rollback - Rollback last migration');
          logger.info('  npm run migrate reset   - Reset database');
          logger.info('  npm run migrate status  - Show migration status');
          logger.info('  npm run migrate create <name> - Create new migration');
      }

      await Database.disconnect();
      process.exit(0);
    } catch (error) {
      logger.error('Migration command failed:', error);
      await Database.disconnect();
      process.exit(1);
    }
  })();
}
