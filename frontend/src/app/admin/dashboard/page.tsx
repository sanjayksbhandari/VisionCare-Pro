'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api/admin';
import { extractRecordData } from '@/lib/api/helpers';
import { getApiErrorMessage } from '@/lib/api/errors';
import { USER_ROLES } from '@/lib/auth/roles';
import { formatInr } from '@/lib/format/currency';
import { useRequireRole } from '@/hooks/useRequireRole';

export default function AdminDashboardPage() {
  const { isReady } = useRequireRole([USER_ROLES.ADMIN, USER_ROLES.STAFF], '/admin/dashboard');
  const [userStats, setUserStats] = useState<Record<string, number>>({});
  const [orderStats, setOrderStats] = useState<Record<string, number>>({});
  const [appointmentStats, setAppointmentStats] = useState<Record<string, number>>({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const loadStats = async () => {
      try {
        const [usersResponse, ordersResponse, appointmentsResponse] = await Promise.all([
          adminApi.userStatistics(),
          adminApi.orderStatistics(),
          adminApi.appointmentStatistics(),
        ]);

        setUserStats(extractRecordData<Record<string, number>>(usersResponse.data?.data) || {});
        setOrderStats(extractRecordData<Record<string, number>>(ordersResponse.data?.data) || {});
        setAppointmentStats(
          extractRecordData<Record<string, number>>(appointmentsResponse.data?.data) || {}
        );
      } catch (error) {
        setMessage(getApiErrorMessage(error, 'Unable to load admin dashboard.'));
      }
    };

    loadStats();
  }, [isReady]);

  if (!isReady) {
    return <main className="mx-auto max-w-6xl p-8">Loading dashboard...</main>;
  }

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
      <p className="mt-2 text-slate-600">Platform overview for users, orders, and appointments.</p>

      {message ? <p className="mt-4 text-sm text-red-600">{message}</p> : null}

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total users</p>
          <p className="mt-2 text-3xl font-semibold">{userStats.total_users || 0}</p>
          <p className="mt-1 text-xs text-slate-500">
            {userStats.total_patients || 0} patients · {userStats.total_doctors || 0} doctors
          </p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total orders</p>
          <p className="mt-2 text-3xl font-semibold">{orderStats.total_orders || 0}</p>
          <p className="mt-1 text-xs text-slate-500">
            Revenue {formatInr(Number(orderStats.total_revenue || 0))}
          </p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Appointments</p>
          <p className="mt-2 text-3xl font-semibold">{appointmentStats.total || 0}</p>
          <p className="mt-1 text-xs text-slate-500">
            {appointmentStats.pending || 0} pending · {appointmentStats.completed || 0} completed
          </p>
        </div>
      </section>
    </main>
  );
}
