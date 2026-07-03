/**
 * Server Entry Point
 * Initializes and starts the Express server
 *
 * @module server
 * @author VisionCare Pro Team
 */

import createApp from './app.js';
import config from './config/environment.js';
import Database from './config/database.js';
import Cache from './config/cache.js';
import logger from './utils/logger.js';
import {
  setupGracefulShutdown,
  handleUnhandledRejection,
  handleUncaughtException,
} from './middleware/errorHandler.js';

/**
 * Start the server
 */
const startServer = async () => {
  try {
    logger.info('Connecting to database...');
    await Database.connect();
    const dbHealthy = await Database.healthCheck();
    if (!dbHealthy) {
      throw new Error('Database health check failed');
    }
    logger.info('Database connection established successfully');

    logger.info('Connecting to cache...');
    await Cache.connect();
    const cacheHealthy = await Cache.healthCheck();
    if (!cacheHealthy) {
      throw new Error('Cache health check failed');
    }
    logger.info('Cache connection established successfully');

    const app = createApp();

    const server = app.listen(config.port, () => {
      logger.info(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║              VisionCare Pro API Server Started                ║
║                                                               ║
║  Environment: ${config.env.padEnd(46)} ║
║  Port:        ${config.port.toString().padEnd(46)} ║
║  Database:    PostgreSQL ${config.database.host.padEnd(33)} ║
║  Schema:      ${config.database.schema.padEnd(46)} ║
║  Cache:       Redis ${config.redis.host.padEnd(38)} ║
║                                                               ║
║  Server Time: ${new Date().toISOString().padEnd(46)} ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
      `);
    });

    setupGracefulShutdown(server, Database);
    handleUnhandledRejection();
    handleUncaughtException();
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
