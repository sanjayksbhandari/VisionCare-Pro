'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { appointmentsApi } from '@/lib/api/appointments';
import { authApi } from '@/lib/api/auth';
import { getApiErrorMessage, isUnauthorizedError } from '@/lib/api/errors';
import { doctorsApi, type DoctorProfile } from '@/lib/api/doctors';
import { patientsApi } from '@/lib/api/patients';
import { buildLoginUrl, clearSession } from '@/lib/auth/session';
import { USER_ROLES } from '@/lib/auth/roles';
import { useRequireRole } from '@/hooks/useRequireRole';
import type { Appointment } from '@/types/api';

function getErrorMessage(error: unknown, fallback: string) {
  return getApiErrorMessage(error, fallback);
}

export default function AppointmentsPage() {
  const router = useRouter();
  const { isReady } = useRequireRole([USER_ROLES.PATIENT], '/appointments');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [patientId, setPatientId] = useState('');
  const [patientSummary, setPatientSummary] = useState<{
    name: string;
    email: string;
    phone?: string;
  } | null>(null);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    type: 'in-person',
    reason: '',
    notes: '',
  });

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const bootstrap = async () => {
      try {
        const [meResponse, doctorsResponse] = await Promise.all([
          authApi.me(),
          doctorsApi.list({ isAvailable: true }),
        ]);

        const user = meResponse.data?.data;
        const doctorList = doctorsResponse.data?.data?.data || [];
        setDoctors(Array.isArray(doctorList) ? doctorList : []);

        if (doctorList.length === 0) {
          setMessage(
            'No doctors are available yet. Run "npm run db:seed" in the backend folder, then refresh this page.'
          );
        }

        if (user?.id) {
          try {
            const patientResponse = await patientsApi.byUserId(user.id);
            const patient = patientResponse.data?.data;
            if (patient?.id) {
              setPatientId(patient.id);
              setPatientSummary({
                name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email,
                email: user.email,
                phone: user.phone || undefined,
              });
            } else {
              setMessage('No patient profile found for your account. Register as a patient first.');
            }
          } catch {
            setMessage('No patient profile found for your account. Register as a patient first.');
          }
        }

        await loadUpcoming({ silent: true });
      } catch (error) {
        if (isUnauthorizedError(error)) {
          clearSession();
          router.replace(buildLoginUrl('/appointments'));
          return;
        }
        setMessage(getErrorMessage(error, 'Failed to load appointment data.'));
      }
    };

    bootstrap();
  }, [isReady, router]);

  const loadUpcoming = async (options?: { silent?: boolean }) => {
    try {
      const response = await appointmentsApi.upcoming();
      const payload = response.data?.data;
      const list = Array.isArray(payload) ? payload : (payload as { data?: Appointment[] })?.data || [];
      setAppointments(list);
      if (!options?.silent) {
        setMessage('Upcoming appointments loaded.');
      }
    } catch (error) {
      setMessage(getErrorMessage(error, 'Failed to load upcoming appointments.'));
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!patientId) {
      setMessage('Patient profile is required. Register or log in with a patient account.');
      return;
    }

    if (!formData.doctor_id) {
      setMessage('Please select a doctor.');
      return;
    }

    try {
      await appointmentsApi.create({
        patient_id: patientId,
        doctor_id: formData.doctor_id,
        appointment_date: formData.appointment_date,
        appointment_time: formData.appointment_time.slice(0, 5),
        type: formData.type,
        reason: formData.reason,
        notes: formData.notes,
      });
      setMessage('Appointment booked successfully.');
      await loadUpcoming();
    } catch (error) {
      setMessage(getErrorMessage(error, 'Failed to create appointment.'));
    }
  };

  if (!isReady) {
    return (
      <main className="mx-auto max-w-6xl p-8">
        <p className="text-sm text-slate-600">Checking your session...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-2xl font-semibold">Appointments</h1>
      <p className="mt-2 text-sm text-slate-600">
        Sign in is required so we can link bookings to your medical profile (patient record) and send
        confirmations to your phone and email.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <form onSubmit={onSubmit} className="space-y-3 rounded-xl bg-white p-6 shadow">
          <h2 className="text-lg font-semibold">Book appointment</h2>

          {patientSummary ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
              <p className="font-medium text-slate-900">Booking for: {patientSummary.name}</p>
              <p className="text-slate-600">{patientSummary.email}</p>
              <p className="mt-1 text-xs text-slate-500">
                Appointments are stored under your patient profile — the medical record tied to your account,
                not a separate ID you need to remember.
              </p>
              {patientSummary.phone ? (
                <p className="text-slate-600">Mobile: {patientSummary.phone}</p>
              ) : (
                <p className="text-slate-500">Add your mobile number in Profile for SMS updates.</p>
              )}
            </div>
          ) : null}

          <select
            className="w-full rounded border px-3 py-2"
            value={formData.doctor_id}
            onChange={(event) => setFormData((prev) => ({ ...prev, doctor_id: event.target.value }))}
            required
            disabled={!patientId || doctors.length === 0}
          >
            <option value="">
              {doctors.length === 0 ? 'No doctors available' : 'Select doctor'}
            </option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.user?.first_name || 'Doctor'} {doctor.user?.last_name || ''} - {doctor.specialization}
              </option>
            ))}
          </select>

          <input
            type="date"
            className="w-full rounded border px-3 py-2"
            value={formData.appointment_date}
            onChange={(event) => setFormData((prev) => ({ ...prev, appointment_date: event.target.value }))}
            required
            disabled={!patientId}
          />
          <input
            type="time"
            className="w-full rounded border px-3 py-2"
            value={formData.appointment_time}
            onChange={(event) => setFormData((prev) => ({ ...prev, appointment_time: event.target.value }))}
            required
            disabled={!patientId}
          />
          <select
            className="w-full rounded border px-3 py-2"
            value={formData.type}
            onChange={(event) => setFormData((prev) => ({ ...prev, type: event.target.value }))}
            disabled={!patientId}
          >
            <option value="in-person">In-person</option>
            <option value="telemedicine">Telemedicine</option>
          </select>
          <textarea
            className="w-full rounded border px-3 py-2"
            placeholder="Reason"
            value={formData.reason}
            onChange={(event) => setFormData((prev) => ({ ...prev, reason: event.target.value }))}
            required
            disabled={!patientId}
          />
          <textarea
            className="w-full rounded border px-3 py-2"
            placeholder="Notes"
            value={formData.notes}
            onChange={(event) => setFormData((prev) => ({ ...prev, notes: event.target.value }))}
            disabled={!patientId}
          />
          <button
            type="submit"
            className="rounded bg-primary px-4 py-2 text-white disabled:opacity-60"
            disabled={!patientId || doctors.length === 0}
          >
            Book
          </button>
        </form>

        <section className="rounded-xl bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Upcoming appointments</h2>
            <button type="button" onClick={loadUpcoming} className="rounded border px-3 py-1 text-sm">
              Refresh
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {appointments.map((appointment) => (
              <div key={appointment.id} className="rounded border p-3">
                <p className="font-medium">
                  {appointment.appointment_date} at {appointment.appointment_time}
                </p>
                <p className="text-sm text-slate-600">Status: {appointment.status}</p>
                <p className="text-sm text-slate-600">Reason: {appointment.reason}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {message ? <p className="mt-4 text-sm text-slate-600">{message}</p> : null}
    </main>
  );
}
