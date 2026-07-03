import apiClient from './client';

export const paymentsApi = {
  createStripeIntent: (orderId: string, currency = 'usd') =>
    apiClient.post('/payments/stripe/intent', { orderId, currency }),
  createRazorpayOrder: (orderId: string, currency = 'INR') =>
    apiClient.post('/payments/razorpay/order', { orderId, currency }),
  verifyRazorpayPayment: (payload: Record<string, unknown>) =>
    apiClient.post('/payments/razorpay/verify', payload),
  recordRazorpayFailure: (orderId: string) =>
    apiClient.post('/payments/razorpay/failed', { orderId }),
};
