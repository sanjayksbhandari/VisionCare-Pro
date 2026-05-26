/**
 * Express Application Setup
 * Configures Express app with middleware and routes
 * 
 * @module app
 * @author VisionCare Pro Team
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import config from './config/environment.js';
import logger from './utils/logger.js';
import routes from './routes/index.js';
import PaymentController from './controllers/PaymentController.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

/**
 * Create and configure Express application
 * @returns {express.Application} Configured Express app
 */
const createApp = () => {
  const app = express();

  // Security middleware
  app.use(helmet());

  // CORS configuration
  app.use(
    cors({
      origin: config.cors.origin,
      credentials: config.cors.credentials,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  // Compression middleware
  app.use(compression());

  // Stripe webhook must use raw body for signature verification
  app.post(
    '/api/payments/stripe/webhook',
    express.raw({ type: 'application/json' }),
    PaymentController.stripeWebhook
  );

  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request logging middleware
  if (config.nodeEnv === 'development') {
    app.use(morgan('dev'));
  }
  app.use(requestLogger);

  // API routes
  app.use('/api', routes);

  // Root endpoint
  app.get('/', (req, res) => {
    res.json({
      success: true,
      message: 'Welcome to VisionCare Pro API',
      version: '1.0.0',
      documentation: '/api/health',
    });
  });

  // 404 handler
  app.use(notFoundHandler);

  // Global error handler
  app.use(errorHandler);

  return app;
};

export default createApp;
