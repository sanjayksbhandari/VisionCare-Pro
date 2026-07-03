'use client';

import { useCallback, useEffect, useState } from 'react';
import { appointmentsApi } from '@/lib/api/appointments';
import { extractListData } from '@/lib/api/helpers';
import { getApiErrorMessage } from '@/lib/api/errors';
import { doctorsApi, type DoctorAppointment } from '@/lib/api/doctors';
import { USER_ROLES } from '@/lib/auth/roles';
import { useDoctorProfile } from '@/hooks/useDoctorProfile';
import { useRequireRole } from '@/hooks/useRequireRole';

const STATUS_OPTIONS = ['confirmed', 'completed', 'no-show', 'cancelled'];

export default function DoctorAppointmentsPage() {
  const { isReady } = useRequireRole([USER_ROLES.DOCTOR], '/doctor/appointments');
  const { doctorId } = useDoctorProfile(isReady);
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const loadAppointments = useCallback(async () => {
    if (!doctorId) {
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const response = await doctorsApi.getAppointments(doctorId, { limit: 50 });
      setAppointments(extractListData<DoctorAppointment>(response.data?.data));
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to load appointments.'));
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    if (isReady && doctorId) {
      loadAppointments();
    }
  }, [doctorId, isReady, loadAppointments]);

  const updateStatus = async (appointmentId: string, status: string) => {
    setMessage('');

    try {
      await appointmentsApi.updateStatus(appointmentId, status);
      setMessage(`Appointment marked as ${status}.`);
      await loadAppointments();
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to update appointment status.'));
    }
  };

  if (!isReady) {
    return <main className="mx-auto max-w-6xl p-8">Loading appointments...</main>;
  }

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-3xl font-bold text-slate-900">Doctor Appointments</h1>
      <p className="mt-2 text-slate-600">Review and update appointment statuses.</p>

      {message ? <p className="mt-4 text-sm text-slate-700">{message}</p> : null}

      <div className="mt-6 overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={5}>
                  Loading appointments...
                </td>
              </tr>
            ) : appointments.length === 0 ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={5}>
                  No appointments found.
                </td>
              </tr>
            ) : (
              appointments.map((appointment) => (
                <tr key={appointment.id} className="border-b">
                  <td className="px-4 py-3">{appointment.appointment_date}</td>
                  <td className="px-4 py-3">{appointment.appointment_time}</td>
                  <td className="px-4 py-3">{appointment.patient?.name || appointment.patient_id}</td>
                  <td className="px-4 py-3 capitalize">{appointment.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {STATUS_OPTIONS.map((status) => (
                        <button
                          key={status}
                          type="button"
                          disabled={appointment.status === status}
                          onClick={() => updateStatus(appointment.id, status)}
                          className="rounded border px-2 py-1 text-xs capitalize disabled:opacity-40"
                        >
                          {status}
                        </button>
                      ))}
                    </div>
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
