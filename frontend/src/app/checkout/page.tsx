'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearCart } from '@/store/slices/cartSlice';
import { getApiErrorMessage } from '@/lib/api/errors';
import { formatInr } from '@/lib/format/currency';
import { openRazorpayCheckout } from '@/lib/payments/razorpay';
import { setPaymentSuccessFlash } from '@/lib/payments/flash';
import { USER_ROLES } from '@/lib/auth/roles';
import { useRequireRole } from '@/hooks/useRequireRole';
import { usePatientProfile } from '@/hooks/usePatientProfile';
import { ordersApi } from '@/lib/api/orders';
import { paymentsApi } from '@/lib/api/payments';

type RazorpayPaymentData = {
  keyId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
};

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const { isReady } = useRequireRole([USER_ROLES.PATIENT], '/checkout');
  const { patientId, summary, error: profileError, isLoading: profileLoading } = usePatientProfile(isReady);

  const [paymentGateway, setPaymentGateway] = useState<'stripe' | 'razorpay'>('razorpay');
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    country: 'India',
    zipCode: '',
  });
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  useEffect(() => {
    if (!summary) {
      return;
    }

    setAddress((prev) => ({
      ...prev,
      fullName: prev.fullName || summary.name,
      phone: prev.phone || summary.phone || '',
    }));
  }, [summary]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!patientId) {
      setMessage(profileError || 'A patient profile is required to place an order.');
      return;
    }

    if (items.length === 0) {
      setMessage('Your cart is empty.');
      return;
    }

    setIsSubmitting(true);
    setMessage('');

    try {
      const orderResponse = await ordersApi.create({
        patient_id: patientId,
        items: items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
        })),
        shipping_address: address,
        billing_address: address,
        payment_method: paymentGateway === 'stripe' ? 'card' : 'upi',
      });

      const order = orderResponse.data?.data;

      if (!order?.id) {
        setMessage('Order was created but the response was incomplete. Check My Orders.');
        return;
      }

      if (paymentGateway === 'stripe') {
        await paymentsApi.createStripeIntent(order.id, 'inr');
        setMessage('Stripe checkout is not wired in the UI yet. Your order was saved as pending payment.');
        router.push('/orders');
        return;
      }

      const paymentResponse = await paymentsApi.createRazorpayOrder(order.id, 'INR');
      const paymentData = paymentResponse.data?.data as RazorpayPaymentData | undefined;

      if (!paymentData?.keyId || !paymentData.razorpayOrderId || !paymentData.amount) {
        throw new Error('Invalid Razorpay payment response from server.');
      }

      await openRazorpayCheckout({
        keyId: paymentData.keyId,
        amount: paymentData.amount,
        currency: paymentData.currency || 'INR',
        orderId: order.id,
        razorpayOrderId: paymentData.razorpayOrderId,
        name: summary?.name,
        email: summary?.email,
        phone: summary?.phone,
        onSuccess: async (response) => {
          const verifyResponse = await paymentsApi.verifyRazorpayPayment({
            order_id: order.id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });

          const verified = verifyResponse.data?.data?.verified;
          if (!verified) {
            throw new Error('Payment could not be verified. Please contact support if amount was deducted.');
          }

          dispatch(clearCart());
          setPaymentSuccessFlash();
          router.push('/orders');
        },
        onFailure: async (reason) => {
          try {
            await paymentsApi.recordRazorpayFailure(order.id);
          } catch {
            // Keep the user-facing Razorpay failure message even if recording fails.
          }
          setMessage(reason);
        },
        onDismiss: () => {
          setMessage('Payment cancelled. Your order is saved with pending payment — you can retry from My Orders.');
        },
      });
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Checkout failed. Please verify your details and try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isReady || profileLoading) {
    return (
      <main className="mx-auto max-w-4xl p-8">
        <p className="text-sm text-slate-600">Preparing checkout...</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-4xl p-8">
        <h1 className="text-2xl font-semibold">Checkout</h1>
        <p className="mt-4 text-slate-600">Your cart is empty.</p>
        <Link href="/shop" className="mt-4 inline-block rounded bg-primary px-4 py-2 text-white">
          Browse shop
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      <p className="mt-2 text-sm text-slate-600">
        Orders are linked to your patient profile so prescriptions and delivery details stay in one place.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow">
        {summary ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
            <p className="font-medium text-slate-900">Ordering for: {summary.name}</p>
            <p className="text-slate-600">{summary.email}</p>
            {summary.phone ? <p className="text-slate-600">Mobile: {summary.phone}</p> : null}
          </div>
        ) : (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            {profileError || 'Unable to load your patient profile.'}
          </p>
        )}

        <div className="rounded-lg border border-slate-200 p-3">
          <p className="text-sm font-medium text-slate-900">Order summary</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            {items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-4">
                <span>
                  {item.name} x {item.quantity}
                </span>
                <span>{formatInr(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <input
            className="rounded border px-3 py-2"
            placeholder="Full name"
            value={address.fullName}
            onChange={(event) => setAddress((prev) => ({ ...prev, fullName: event.target.value }))}
            required
          />
          <input
            className="rounded border px-3 py-2"
            placeholder="Phone"
            value={address.phone}
            onChange={(event) => setAddress((prev) => ({ ...prev, phone: event.target.value }))}
            required
          />
          <input
            className="rounded border px-3 py-2 md:col-span-2"
            placeholder="Street"
            value={address.street}
            onChange={(event) => setAddress((prev) => ({ ...prev, street: event.target.value }))}
            required
          />
          <input
            className="rounded border px-3 py-2"
            placeholder="City"
            value={address.city}
            onChange={(event) => setAddress((prev) => ({ ...prev, city: event.target.value }))}
            required
          />
          <input
            className="rounded border px-3 py-2"
            placeholder="State"
            value={address.state}
            onChange={(event) => setAddress((prev) => ({ ...prev, state: event.target.value }))}
            required
          />
          <input
            className="rounded border px-3 py-2"
            placeholder="Country"
            value={address.country}
            onChange={(event) => setAddress((prev) => ({ ...prev, country: event.target.value }))}
            required
          />
          <input
            className="rounded border px-3 py-2"
            placeholder="PIN code"
            value={address.zipCode}
            onChange={(event) => setAddress((prev) => ({ ...prev, zipCode: event.target.value }))}
            required
          />
        </div>

        <select
          className="rounded border px-3 py-2"
          value={paymentGateway}
          onChange={(event) => setPaymentGateway(event.target.value as 'stripe' | 'razorpay')}
        >
          <option value="razorpay">Razorpay (UPI / cards)</option>
          <option value="stripe">Stripe (cards)</option>
        </select>

        <p className="text-lg font-semibold">Order total: {formatInr(total)}</p>
        <p className="text-sm text-slate-500">
          You will be redirected to Razorpay secure checkout to complete payment.
        </p>

        <button
          type="submit"
          className="rounded bg-primary px-4 py-2 text-white disabled:opacity-60"
          disabled={!patientId || isSubmitting}
        >
          {isSubmitting ? 'Processing...' : 'Pay with Razorpay'}
        </button>

        {message ? <p className="text-sm text-slate-600">{message}</p> : null}
      </form>
    </main>
  );
}
