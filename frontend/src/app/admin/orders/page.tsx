'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '@/lib/api/admin';
import { extractListData } from '@/lib/api/helpers';
import { getApiErrorMessage } from '@/lib/api/errors';
import { USER_ROLES } from '@/lib/auth/roles';
import { formatInr } from '@/lib/format/currency';
import { useRequireRole } from '@/hooks/useRequireRole';
import type { Order } from '@/types/api';

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
  const { isReady } = useRequireRole([USER_ROLES.ADMIN, USER_ROLES.STAFF], '/admin/orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await adminApi.recentOrders(50);
      setOrders(extractListData<Order>(response.data?.data));
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to load orders.'));
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isReady) {
      loadOrders();
    }
  }, [isReady, loadOrders]);

  const updateStatus = async (orderId: string, status: string) => {
    setMessage('');

    try {
      await adminApi.updateOrderStatus(orderId, status);
      setMessage(`Order updated to ${status}.`);
      await loadOrders();
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to update order status.'));
    }
  };

  if (!isReady) {
    return <main className="mx-auto max-w-6xl p-8">Loading orders...</main>;
  }

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-3xl font-bold text-slate-900">Order Management</h1>
      <p className="mt-2 text-slate-600">Review recent orders and update fulfillment status.</p>

      {message ? <p className="mt-4 text-sm text-slate-700">{message}</p> : null}

      <div className="mt-6 overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Update</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={5}>
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={5}>
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="border-b">
                  <td className="px-4 py-3">
                    <p className="font-medium">{order.order_number}</p>
                    <p className="text-xs text-slate-500">{order.created_at}</p>
                  </td>
                  <td className="px-4 py-3">{formatInr(order.total)}</td>
                  <td className="px-4 py-3 capitalize">{order.payment_status}</td>
                  <td className="px-4 py-3 capitalize">{order.status}</td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(event) => updateStatus(order.id, event.target.value)}
                      className="rounded border px-2 py-1"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
