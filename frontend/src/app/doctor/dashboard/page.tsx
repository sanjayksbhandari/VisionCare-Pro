'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { appointmentsApi } from '@/lib/api/appointments';
import { extractListData, extractRecordData } from '@/lib/api/helpers';
import { getApiErrorMessage } from '@/lib/api/errors';
import { doctorsApi } from '@/lib/api/doctors';
import { USER_ROLES } from '@/lib/auth/roles';
import { useDoctorProfile } from '@/hooks/useDoctorProfile';
import { useRequireRole } from '@/hooks/useRequireRole';
import type { Appointment } from '@/types/api';

export default function DoctorDashboardPage() {
  const { isReady } = useRequireRole([USER_ROLES.DOCTOR], '/doctor/dashboard');
  const { doctorId } = useDoctorProfile(isReady);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isReady || !doctorId) {
      return;
    }

    const loadDashboard = async () => {
      try {
        const [upcomingResponse, statsResponse] = await Promise.all([
          appointmentsApi.upcoming({ limit: 5 }),
          doctorsApi.getStatistics(doctorId),
        ]);

        setAppointments(extractListData<Appointment>(upcomingResponse.data?.data));
        setStats(extractRecordData<Record<string, number>>(statsResponse.data?.data) || {});
      } catch (error) {
        setMessage(getApiErrorMessage(error, 'Unable to load doctor dashboard.'));
      }
    };

    loadDashboard();
  }, [doctorId, isReady]);

  if (!isReady) {
    return <main className="mx-auto max-w-6xl p-8">Loading dashboard...</main>;
  }

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-3xl font-bold text-slate-900">Doctor Dashboard</h1>
      <p className="mt-2 text-slate-600">Manage your schedule, appointments, and availability.</p>

      {message ? <p className="mt-4 text-sm text-red-600">{message}</p> : null}

      <section className="mt-8 grid gap-4 md:grid-cols-4">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total appointments</p>
          <p className="mt-2 text-3xl font-semibold">{stats.total_appointments || 0}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Completed</p>
          <p className="mt-2 text-3xl font-semibold">{stats.completed_appointments || 0}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Cancelled</p>
          <p className="mt-2 text-3xl font-semibold">{stats.cancelled_appointments || 0}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Upcoming today</p>
          <p className="mt-2 text-3xl font-semibold">{appointments.length}</p>
        </div>
      </section>

      <section className="mt-8 rounded-xl border bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Upcoming appointments</h2>
          <Link href="/doctor/appointments" className="text-sm text-primary underline">
            Manage all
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
      </section>

      <section className="mt-8 flex flex-wrap gap-3">
        <Link href="/doctor/appointments" className="rounded bg-primary px-4 py-2 text-white">
          View appointments
        </Link>
        <Link href="/doctor/availability" className="rounded border px-4 py-2">
          Manage availability
        </Link>
        <Link href="/doctor/profile" className="rounded border px-4 py-2">
          Edit profile
        </Link>
      </section>
    </main>
  );
}
