/**
 * Payment Controller
 * Exposes payment integration endpoints.
 *
 * @module controllers/PaymentController
 */

import PaymentService from '../services/PaymentService.js';
import { successResponse } from '../utils/response.js';
import { asyncHandler } from '../middleware/errorHandler.js';

class PaymentController {
  createStripeIntent = asyncHandler(async (req, res) => {
    const { orderId, currency } = req.body;
    const result = await PaymentService.createStripePaymentIntent(orderId, currency || 'usd');
    res.json(successResponse('Stripe payment intent created successfully', result));
  });

  createRazorpayOrder = asyncHandler(async (req, res) => {
    const { orderId, currency } = req.body;
    const result = await PaymentService.createRazorpayOrder(orderId, currency || 'INR');
    res.json(successResponse('Razorpay order created successfully', result));
  });

  verifyRazorpayPayment = asyncHandler(async (req, res) => {
    const result = await PaymentService.verifyRazorpayPayment(req.body);
    res.json(successResponse('Razorpay payment verified successfully', result));
  });

  recordRazorpayFailure = asyncHandler(async (req, res) => {
    const { orderId } = req.body;
    const result = await PaymentService.recordRazorpayFailure(orderId, req.user.id);
    res.json(successResponse('Payment failure recorded', result));
  });

  stripeWebhook = asyncHandler(async (req, res) => {
    const signature = req.headers['stripe-signature'];
    const payloadBuffer = req.body;
    const result = await PaymentService.handleStripeWebhook(signature, payloadBuffer);
    res.json(result);
  });
}

export default new PaymentController();
