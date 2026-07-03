'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { appointmentsApi } from '@/lib/api/appointments';
import { extractListData } from '@/lib/api/helpers';
import { getApiErrorMessage } from '@/lib/api/errors';
import { ordersApi } from '@/lib/api/orders';
import { USER_ROLES } from '@/lib/auth/roles';
import { formatInr } from '@/lib/format/currency';
import { useRequireRole } from '@/hooks/useRequireRole';
import type { Appointment, Order } from '@/types/api';

export default function PatientDashboardPage() {
  const { isReady } = useRequireRole([USER_ROLES.PATIENT], '/patient/dashboard');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const loadDashboard = async () => {
      try {
        const [appointmentsResponse, ordersResponse] = await Promise.all([
          appointmentsApi.upcoming({ limit: 5 }),
          ordersApi.myOrders({ limit: 5 }),
        ]);

        setAppointments(extractListData<Appointment>(appointmentsResponse.data?.data));
        setOrders(extractListData<Order>(ordersResponse.data?.data));
      } catch (error) {
        setMessage(getApiErrorMessage(error, 'Unable to load dashboard data.'));
      }
    };

    loadDashboard();
  }, [isReady]);

  if (!isReady) {
    return <main className="mx-auto max-w-6xl p-8">Loading dashboard...</main>;
  }

  const upcomingCount = appointments.length;
  const recentOrderTotal = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-3xl font-bold text-slate-900">Patient Dashboard</h1>
      <p className="mt-2 text-slate-600">Your appointments, orders, and quick actions in one place.</p>

      {message ? <p className="mt-4 text-sm text-red-600">{message}</p> : null}

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Upcoming appointments</p>
          <p className="mt-2 text-3xl font-semibold">{upcomingCount}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Recent orders</p>
          <p className="mt-2 text-3xl font-semibold">{orders.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Recent order value</p>
          <p className="mt-2 text-3xl font-semibold">{formatInr(recentOrderTotal)}</p>
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Upcoming appointments</h2>
            <Link href="/appointments" className="text-sm text-primary underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {appointments.length === 0 ? (
              <li className="text-sm text-slate-500">No upcoming appointments.</li>
            ) : (
              appointments.map((appointment) => (
                <li key={appointment.id} className="rounded border p-3 text-sm">
                  <p className="font-medium">
                    {appointment.appointment_date} at {appointment.appointment_time}
                  </p>
                  <p className="text-slate-600">Status: {appointment.status}</p>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent orders</h2>
            <Link href="/orders" className="text-sm text-primary underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {orders.length === 0 ? (
              <li className="text-sm text-slate-500">No orders yet.</li>
            ) : (
              orders.map((order) => (
                <li key={order.id} className="rounded border p-3 text-sm">
                  <p className="font-medium">{order.order_number}</p>
                  <p className="text-slate-600">
                    {formatInr(order.total)} · {order.status}
                  </p>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      <section className="mt-8 flex flex-wrap gap-3">
        <Link href="/appointments" className="rounded bg-primary px-4 py-2 text-white">
          Book appointment
        </Link>
        <Link href="/shop" className="rounded border px-4 py-2">
          Browse shop
        </Link>
        <Link href="/cart" className="rounded border px-4 py-2">
          View cart
        </Link>
      </section>
    </main>
  );
}
