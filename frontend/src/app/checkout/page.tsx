'use client';

import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearCart } from '@/store/slices/cartSlice';
import { ordersApi } from '@/lib/api/orders';
import { paymentsApi } from '@/lib/api/payments';

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);

  const [patientId, setPatientId] = useState('');
  const [paymentGateway, setPaymentGateway] = useState<'stripe' | 'razorpay'>('stripe');
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
  });
  const [message, setMessage] = useState('');

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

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

      if (paymentGateway === 'stripe') {
        await paymentsApi.createStripeIntent(order.id);
      } else {
        await paymentsApi.createRazorpayOrder(order.id);
      }

      dispatch(clearCart());
      setMessage('Order created. Proceed with payment from configured gateway flow.');
      router.push('/orders');
    } catch (error) {
      setMessage('Checkout failed. Verify IDs and backend configuration.');
    }
  };

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-2xl font-semibold">Checkout</h1>

      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow">
        <input className="w-full rounded border px-3 py-2" placeholder="Patient ID" value={patientId} onChange={(event) => setPatientId(event.target.value)} required />
        <div className="grid gap-3 md:grid-cols-2">
          <input className="rounded border px-3 py-2" placeholder="Full name" value={address.fullName} onChange={(event) => setAddress((prev) => ({ ...prev, fullName: event.target.value }))} required />
          <input className="rounded border px-3 py-2" placeholder="Phone" value={address.phone} onChange={(event) => setAddress((prev) => ({ ...prev, phone: event.target.value }))} required />
          <input className="rounded border px-3 py-2 md:col-span-2" placeholder="Street" value={address.street} onChange={(event) => setAddress((prev) => ({ ...prev, street: event.target.value }))} required />
          <input className="rounded border px-3 py-2" placeholder="City" value={address.city} onChange={(event) => setAddress((prev) => ({ ...prev, city: event.target.value }))} required />
          <input className="rounded border px-3 py-2" placeholder="State" value={address.state} onChange={(event) => setAddress((prev) => ({ ...prev, state: event.target.value }))} required />
          <input className="rounded border px-3 py-2" placeholder="Country" value={address.country} onChange={(event) => setAddress((prev) => ({ ...prev, country: event.target.value }))} required />
          <input className="rounded border px-3 py-2" placeholder="Zip code" value={address.zipCode} onChange={(event) => setAddress((prev) => ({ ...prev, zipCode: event.target.value }))} required />
        </div>

        <select className="rounded border px-3 py-2" value={paymentGateway} onChange={(event) => setPaymentGateway(event.target.value as 'stripe' | 'razorpay')}>
          <option value="stripe">Stripe</option>
          <option value="razorpay">Razorpay</option>
        </select>

        <p className="text-lg font-semibold">Order total: ${total.toFixed(2)}</p>

        <button type="submit" className="rounded bg-primary px-4 py-2 text-white">
          Place order
        </button>

        {message ? <p className="text-sm text-slate-600">{message}</p> : null}
      </form>
    </main>
  );
}
