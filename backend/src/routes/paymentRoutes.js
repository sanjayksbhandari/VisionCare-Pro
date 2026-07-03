/**
 * Payment Routes
 * Stripe and Razorpay integration routes.
 *
 * @module routes/paymentRoutes
 */

import express from 'express';
import PaymentController from '../controllers/PaymentController.js';
import { authenticate } from '../middleware/authentication.js';
import { validateBody } from '../middleware/validation.js';
import { paymentValidation } from '../utils/validators.js';

const router = express.Router();

router.post('/stripe/intent', authenticate, PaymentController.createStripeIntent);
router.post('/razorpay/order', authenticate, PaymentController.createRazorpayOrder);
router.post('/razorpay/verify', authenticate, PaymentController.verifyRazorpayPayment);
router.post(
  '/razorpay/failed',
  authenticate,
  validateBody(paymentValidation.recordRazorpayFailure),
  PaymentController.recordRazorpayFailure
);

export default router;
