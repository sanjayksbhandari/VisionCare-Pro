/**
 * Payment Service
 * Handles Stripe and Razorpay integrations.
 *
 * @module services/PaymentService
 */

import Stripe from 'stripe';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import config from '../config/environment.js';
import OrderRepository from '../repositories/OrderRepository.js';
import OrderService from './OrderService.js';
import logger from '../utils/logger.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';
import { PAYMENT_GATEWAYS, PAYMENT_METHODS, PAYMENT_STATUS } from '../utils/constants.js';

class PaymentService {
  constructor() {
    this.stripe = config.stripe.apiKey ? new Stripe(config.stripe.apiKey) : null;
    this.razorpay =
      config.razorpay.keyId && config.razorpay.keySecret
        ? new Razorpay({
            key_id: config.razorpay.keyId,
            key_secret: config.razorpay.keySecret,
          })
        : null;
  }

  async createStripePaymentIntent(orderId, currency = 'usd') {
    if (!this.stripe) {
      throw new ValidationError('Stripe is not configured');
    }

    const order = await OrderRepository.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (order.payment_status === PAYMENT_STATUS.PAID) {
      throw new ValidationError('Order is already paid');
    }

    const amountInSmallestUnit = Math.round(Number(order.total) * 100);

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: amountInSmallestUnit,
      currency,
      metadata: {
        order_id: orderId,
      },
      automatic_payment_methods: { enabled: true },
    });

    await OrderRepository.update(orderId, {
      payment_method: PAYMENT_METHODS.CREDIT_CARD,
      payment_id: paymentIntent.id,
    });

    logger.info('Stripe payment intent created', { orderId, paymentIntentId: paymentIntent.id });

    return {
      gateway: PAYMENT_GATEWAYS.STRIPE,
      orderId,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      amount: order.total,
      currency,
    };
  }

  async createRazorpayOrder(orderId, currency = 'INR') {
    if (!this.razorpay) {
      throw new ValidationError('Razorpay is not configured');
    }

    const order = await OrderRepository.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (order.payment_status === PAYMENT_STATUS.PAID) {
      throw new ValidationError('Order is already paid');
    }

    const amountInSmallestUnit = Math.round(Number(order.total) * 100);

    const razorpayOrder = await this.razorpay.orders.create({
      amount: amountInSmallestUnit,
      currency,
      receipt: `receipt_${order.order_number}`,
      notes: {
        order_id: orderId,
      },
    });

    await OrderRepository.update(orderId, {
      payment_method: PAYMENT_METHODS.UPI,
      payment_id: razorpayOrder.id,
    });

    logger.info('Razorpay order created', { orderId, razorpayOrderId: razorpayOrder.id });

    return {
      gateway: PAYMENT_GATEWAYS.RAZORPAY,
      orderId,
      keyId: config.razorpay.keyId,
      razorpayOrderId: razorpayOrder.id,
      amount: amountInSmallestUnit,
      currency,
    };
  }

  async verifyRazorpayPayment(payload) {
    if (!this.razorpay) {
      throw new ValidationError('Razorpay is not configured');
    }

    const {
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature,
      order_id: orderId,
    } = payload;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !orderId) {
      throw new ValidationError('Missing Razorpay verification fields');
    }

    const order = await OrderRepository.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (order.payment_status === PAYMENT_STATUS.PAID) {
      return {
        verified: true,
        orderId,
        transactionId: order.payment_id,
        alreadyPaid: true,
      };
    }

    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const receivedBuffer = Buffer.from(razorpaySignature, 'utf8');

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      await OrderService.updatePaymentStatus(orderId, PAYMENT_STATUS.FAILED, {
        payment_id: razorpayOrderId,
      });
      throw new ValidationError('Invalid Razorpay signature');
    }

    if (order.payment_id && order.payment_id !== razorpayOrderId) {
      throw new ValidationError('Payment does not match this order');
    }

    let payment;
    try {
      payment = await this.razorpay.payments.fetch(razorpayPaymentId);
    } catch (error) {
      logger.error('Failed to fetch Razorpay payment', { orderId, razorpayPaymentId, error });
      throw new ValidationError('Unable to confirm payment status with Razorpay');
    }

    const successfulStatuses = new Set(['captured', 'authorized']);
    if (!successfulStatuses.has(payment.status)) {
      await OrderService.updatePaymentStatus(orderId, PAYMENT_STATUS.FAILED, {
        transaction_id: razorpayPaymentId,
        payment_id: razorpayOrderId,
      });
      throw new ValidationError(`Payment was not successful. Razorpay status: ${payment.status}`);
    }

    if (payment.order_id !== razorpayOrderId) {
      await OrderService.updatePaymentStatus(orderId, PAYMENT_STATUS.FAILED, {
        transaction_id: razorpayPaymentId,
        payment_id: razorpayOrderId,
      });
      throw new ValidationError('Payment order mismatch');
    }

    const expectedAmount = Math.round(Number(order.total) * 100);
    if (Number(payment.amount) !== expectedAmount) {
      await OrderService.updatePaymentStatus(orderId, PAYMENT_STATUS.FAILED, {
        transaction_id: razorpayPaymentId,
        payment_id: razorpayOrderId,
      });
      throw new ValidationError('Payment amount mismatch');
    }

    await OrderService.updatePaymentStatus(orderId, PAYMENT_STATUS.PAID, {
      transaction_id: razorpayPaymentId,
      payment_id: razorpayOrderId,
      payment_method: PAYMENT_METHODS.UPI,
    });

    logger.info('Razorpay payment verified', { orderId, razorpayPaymentId, status: payment.status });

    return {
      verified: true,
      orderId,
      transactionId: razorpayPaymentId,
      paymentStatus: payment.status,
    };
  }

  async recordRazorpayFailure(orderId, userId) {
    const order = await OrderRepository.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (order.user_id !== userId) {
      throw new ValidationError('You do not have access to this order');
    }

    if (order.payment_status === PAYMENT_STATUS.PAID) {
      return { orderId, paymentStatus: order.payment_status };
    }

    const updatedOrder = await OrderService.updatePaymentStatus(orderId, PAYMENT_STATUS.FAILED, {
      payment_method: PAYMENT_METHODS.UPI,
    });

    logger.info('Razorpay payment marked failed', { orderId, userId });

    return {
      orderId,
      paymentStatus: updatedOrder.payment_status,
    };
  }

  async handleStripeWebhook(signature, payloadBuffer) {
    if (!this.stripe) {
      throw new ValidationError('Stripe is not configured');
    }

    if (!config.stripe.webhookSecret) {
      throw new ValidationError('Stripe webhook secret is not configured');
    }

    const event = this.stripe.webhooks.constructEvent(
      payloadBuffer,
      signature,
      config.stripe.webhookSecret
    );

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      const orderId = paymentIntent.metadata?.order_id;

      if (orderId) {
        await OrderService.updatePaymentStatus(orderId, PAYMENT_STATUS.PAID, {
          transaction_id: paymentIntent.id,
          payment_method: PAYMENT_METHODS.CREDIT_CARD,
        });
      }
    }

    if (event.type === 'payment_intent.payment_failed') {
      const paymentIntent = event.data.object;
      const orderId = paymentIntent.metadata?.order_id;

      if (orderId) {
        await OrderService.updatePaymentStatus(orderId, PAYMENT_STATUS.FAILED, {
          transaction_id: paymentIntent.id,
          payment_method: PAYMENT_METHODS.CREDIT_CARD,
        });
      }
    }

    return { received: true };
  }
}

export default new PaymentService();
