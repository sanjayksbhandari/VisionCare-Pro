/**
 * Migration Runner
 * Executes pending database migrations.
 */

import Database from '../config/database.js';
import migrationManager from './migrationManager.js';
import logger from '../utils/logger.js';

const run = async () => {
  try {
    await Database.connect();
    await migrationManager.migrate();
    logger.info('Database migrations completed successfully');
    await Database.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error('Database migration failed:', error);
    await Database.disconnect();
    process.exit(1);
  }
};

run();
