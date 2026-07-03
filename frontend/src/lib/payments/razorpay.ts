type RazorpayHandlerResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayCheckoutOptions = {
  keyId: string;
  amount: number;
  currency: string;
  orderId: string;
  razorpayOrderId: string;
  name?: string;
  email?: string;
  phone?: string;
  onSuccess: (response: RazorpayHandlerResponse) => Promise<void> | void;
  onFailure?: (reason: string) => void;
  onDismiss?: () => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: { error?: { description?: string; reason?: string } }) => void) => void;
    };
  }
}

let scriptPromise: Promise<void> | null = null;

export function loadRazorpayScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Razorpay is only available in the browser.'));
  }

  if (window.Razorpay) {
    return Promise.resolve();
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-razorpay-checkout="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Razorpay checkout script.')));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.razorpayCheckout = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay checkout script.'));
    document.body.appendChild(script);
  });

  return scriptPromise;
}

export async function openRazorpayCheckout(options: RazorpayCheckoutOptions): Promise<void> {
  await loadRazorpayScript();

  if (!window.Razorpay) {
    throw new Error('Razorpay checkout is unavailable.');
  }

  return new Promise((resolve, reject) => {
    let settled = false;

    const finish = (action: 'resolve' | 'reject', value?: unknown) => {
      if (settled) {
        return;
      }
      settled = true;
      if (action === 'resolve') {
        resolve();
      } else {
        reject(value);
      }
    };

    const checkout = new window.Razorpay!({
      key: options.keyId,
      amount: options.amount,
      currency: options.currency,
      name: 'VisionCare Pro',
      description: 'Order payment',
      order_id: options.razorpayOrderId,
      prefill: {
        name: options.name || '',
        email: options.email || '',
        contact: options.phone || '',
      },
      theme: { color: '#0f766e' },
      handler: async (response: RazorpayHandlerResponse) => {
        try {
          await options.onSuccess(response);
          finish('resolve');
        } catch (error) {
          finish('reject', error);
        }
      },
      modal: {
        ondismiss: () => {
          options.onDismiss?.();
          finish('reject', new Error('Payment cancelled.'));
        },
      },
    });

    checkout.on('payment.failed', (response) => {
      const reason =
        response.error?.description || response.error?.reason || 'Payment failed. Please try again.';
      options.onFailure?.(reason);
      finish('reject', new Error(reason));
    });

    checkout.open();
  });
}
