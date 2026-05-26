/**
 * Database Seed Runner
 * Placeholder seed runner for initial data.
 */

import logger from '../utils/logger.js';

const run = async () => {
  try {
    logger.info('No seed data configured yet. Skipping seed step.');
    process.exit(0);
  } catch (error) {
    logger.error('Database seed failed:', error);
    process.exit(1);
  }
};

run();
