'use client';

import { useCallback, useEffect, useState } from 'react';
import { ordersApi } from '@/lib/api/orders';
import { getApiErrorMessage } from '@/lib/api/errors';
import { formatInr } from '@/lib/format/currency';
import { consumePaymentSuccessFlash } from '@/lib/payments/flash';
import { USER_ROLES } from '@/lib/auth/roles';
import { useRequireRole } from '@/hooks/useRequireRole';
import { usePatientProfile } from '@/hooks/usePatientProfile';
import type { Order, OrderItem } from '@/types/api';

function formatOrderDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function statusBadgeClass(status: string) {
  switch (status) {
    case 'paid':
    case 'confirmed':
    case 'delivered':
      return 'bg-emerald-50 text-emerald-700';
    case 'pending':
      return 'bg-amber-50 text-amber-700';
    case 'cancelled':
    case 'failed':
      return 'bg-rose-50 text-rose-700';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}

function normalizeOrderItems(items: Order['items']): OrderItem[] {
  if (!Array.isArray(items)) {
    return [];
  }

  return items.filter(
    (item): item is OrderItem =>
      Boolean(item && typeof item.quantity === 'number' && typeof item.price === 'number')
  );
}

export default function OrdersPage() {
  const { isReady } = useRequireRole([USER_ROLES.PATIENT], '/orders');
  const { patientId, summary, error: profileError, isLoading: profileLoading } = usePatientProfile(isReady);
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState('');
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  const loadOrders = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!patientId) {
        return;
      }

      setIsLoadingOrders(true);

      try {
        const response = await ordersApi.byPatient(patientId);
        const payload = response.data?.data;
        const resolvedOrders = Array.isArray(payload) ? payload : payload?.data || [];
        setOrders(resolvedOrders as Order[]);

        if (!options?.silent) {
          setMessage('Orders refreshed.');
        }
      } catch (error) {
        setMessage(getApiErrorMessage(error, 'Unable to load orders.'));
        setOrders([]);
      } finally {
        setIsLoadingOrders(false);
      }
    },
    [patientId]
  );

  useEffect(() => {
    if (!isReady || !patientId) {
      return;
    }

    loadOrders({ silent: true });
  }, [isReady, patientId, loadOrders]);

  useEffect(() => {
    if (consumePaymentSuccessFlash()) {
      setMessage('Payment successful. Thank you for your order.');
    }
  }, []);

  if (!isReady || profileLoading) {
    return (
      <main className="mx-auto max-w-5xl p-8">
        <p className="text-sm text-slate-600">Loading your orders...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">My Orders</h1>
          {summary ? (
            <p className="mt-2 text-sm text-slate-600">Orders for {summary.name}</p>
          ) : (
            <p className="mt-2 text-sm text-amber-800">{profileError || 'Unable to load your profile.'}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => loadOrders()}
          className="rounded border px-4 py-2 text-sm"
          disabled={!patientId || isLoadingOrders}
        >
          {isLoadingOrders ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {message ? <p className="mt-4 text-sm text-slate-600">{message}</p> : null}

      <div className="mt-6 space-y-4">
        {isLoadingOrders && orders.length === 0 ? (
          <p className="text-sm text-slate-600">Fetching your orders...</p>
        ) : null}

        {!isLoadingOrders && orders.length === 0 ? (
          <div className="rounded-xl border bg-white p-6 text-sm text-slate-600">
            No orders yet. Items you purchase from the shop will appear here.
          </div>
        ) : null}

        {orders.map((order) => {
          const orderItems = normalizeOrderItems(order.items);

          return (
            <article key={order.id} className="rounded-xl border bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-slate-900">{order.order_number}</p>
                  <p className="mt-1 text-sm text-slate-500">{formatOrderDate(order.created_at)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusBadgeClass(order.status)}`}>
                    {order.status}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusBadgeClass(order.payment_status)}`}
                  >
                    Payment: {order.payment_status}
                  </span>
                </div>
              </div>

              <div className="mt-4 border-t pt-4">
                <p className="text-sm font-medium text-slate-900">Items</p>
                {orderItems.length > 0 ? (
                  <ul className="mt-2 space-y-2">
                    {orderItems.map((item, index) => (
                      <li
                        key={`${order.id}-${item.product_name || 'item'}-${index}`}
                        className="flex items-center justify-between gap-4 text-sm text-slate-600"
                      >
                        <span>
                          {item.product_name || 'Product'} x {item.quantity}
                        </span>
                        <span>{formatInr(Number(item.price) * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">No line items available.</p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-4 border-t pt-4 text-sm text-slate-600">
                {order.subtotal != null ? <span>Subtotal: {formatInr(Number(order.subtotal))}</span> : null}
                {order.tax != null ? <span>Tax: {formatInr(Number(order.tax))}</span> : null}
                {order.shipping_fee != null ? (
                  <span>Shipping: {formatInr(Number(order.shipping_fee))}</span>
                ) : null}
                <span className="font-semibold text-slate-900">Total: {formatInr(Number(order.total))}</span>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
