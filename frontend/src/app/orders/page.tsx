'use client';

import { FormEvent, useState } from 'react';
import { ordersApi } from '@/lib/api/orders';
import { Order } from '@/types/api';

export default function OrdersPage() {
  const [patientId, setPatientId] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState('');

  const onFetchOrders = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const response = await ordersApi.byPatient(patientId);
      const payload = response.data?.data;
      const resolvedOrders = Array.isArray(payload) ? payload : payload?.data || [];
      setOrders(resolvedOrders as Order[]);
      setMessage('Orders loaded successfully.');
    } catch (error) {
      setMessage('Unable to load orders.');
      setOrders([]);
    }
  };

  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-semibold">Orders</h1>

      <form onSubmit={onFetchOrders} className="mt-4 flex gap-2">
        <input
          value={patientId}
          onChange={(event) => setPatientId(event.target.value)}
          placeholder="Patient ID"
          className="w-full rounded border px-3 py-2"
          required
        />
        <button type="submit" className="rounded bg-primary px-4 py-2 text-white">
          Load
        </button>
      </form>

      {message ? <p className="mt-3 text-sm text-slate-600">{message}</p> : null}

      <div className="mt-6 space-y-3">
        {orders.map((order) => (
          <div key={order.id} className="rounded border bg-white p-4">
            <p className="font-semibold">{order.order_number}</p>
            <p className="text-sm text-slate-600">Status: {order.status}</p>
            <p className="text-sm text-slate-600">Payment: {order.payment_status}</p>
            <p className="text-sm text-slate-600">Total: ${Number(order.total).toFixed(2)}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
