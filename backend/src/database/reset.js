/**
 * Database Reset Runner
 * Resets schema and reruns migrations.
 */

import Database from '../config/database.js';
import migrationManager from './migrationManager.js';
import logger from '../utils/logger.js';

const run = async () => {
  try {
    await Database.connect();
    await migrationManager.reset();
    logger.info('Database reset completed successfully');
    await Database.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error('Database reset failed:', error);
    await Database.disconnect();
    process.exit(1);
  }
};

run();
