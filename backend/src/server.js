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
import { gracefulShutdown } from './middleware/errorHandler.js';

/**
 * Start the server
 */
const startServer = async () => {
  try {
    // Test database connection
    logger.info('Testing database connection...');
    const dbHealthy = await Database.healthCheck();
    if (!dbHealthy) {
      throw new Error('Database health check failed');
    }
    logger.info('Database connection established successfully');

    // Test cache connection
    logger.info('Testing cache connection...');
    const cacheHealthy = await Cache.healthCheck();
    if (!cacheHealthy) {
      throw new Error('Cache health check failed');
    }
    logger.info('Cache connection established successfully');

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║              VisionCare Pro API Server Started                ║
║                                                               ║
║  Environment: ${config.nodeEnv.padEnd(46)} ║
║  Port:        ${config.port.toString().padEnd(46)} ║
║  Database:    PostgreSQL ${config.db.host.padEnd(33)} ║
║  Cache:       Redis ${config.redis.host.padEnd(38)} ║
║                                                               ║
║  Server Time: ${new Date().toISOString().padEnd(46)} ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown handlers
    const shutdown = () => gracefulShutdown(server);

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

    // Unhandled rejection handler
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      shutdown();
    });

    // Uncaught exception handler
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      shutdown();
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();
