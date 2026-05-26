'use client';

import { FormEvent, useState } from 'react';
import { appointmentsApi } from '@/lib/api/appointments';
import type { Appointment } from '@/types/api';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    type: 'in-person',
    reason: '',
    notes: '',
  });

  const loadUpcoming = async () => {
    try {
      const response = await appointmentsApi.upcoming();
      const payload = response.data?.data;
      const list = Array.isArray(payload) ? payload : (payload as { data?: Appointment[] })?.data || [];
      setAppointments(list);
      setMessage('Upcoming appointments loaded.');
    } catch {
      setMessage('Failed to load upcoming appointments.');
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await appointmentsApi.create(formData);
      setMessage('Appointment booked successfully.');
      await loadUpcoming();
    } catch {
      setMessage('Failed to create appointment.');
    }
  };

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-2xl font-semibold">Appointments</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <form onSubmit={onSubmit} className="space-y-3 rounded-xl bg-white p-6 shadow">
          <h2 className="text-lg font-semibold">Book appointment</h2>
          <input className="w-full rounded border px-3 py-2" placeholder="Patient ID" value={formData.patient_id} onChange={(event) => setFormData((prev) => ({ ...prev, patient_id: event.target.value }))} required />
          <input className="w-full rounded border px-3 py-2" placeholder="Doctor ID" value={formData.doctor_id} onChange={(event) => setFormData((prev) => ({ ...prev, doctor_id: event.target.value }))} required />
          <input type="date" className="w-full rounded border px-3 py-2" value={formData.appointment_date} onChange={(event) => setFormData((prev) => ({ ...prev, appointment_date: event.target.value }))} required />
          <input type="time" className="w-full rounded border px-3 py-2" value={formData.appointment_time} onChange={(event) => setFormData((prev) => ({ ...prev, appointment_time: event.target.value }))} required />
          <select className="w-full rounded border px-3 py-2" value={formData.type} onChange={(event) => setFormData((prev) => ({ ...prev, type: event.target.value }))}>
            <option value="in-person">In-person</option>
            <option value="telemedicine">Telemedicine</option>
          </select>
          <textarea className="w-full rounded border px-3 py-2" placeholder="Reason" value={formData.reason} onChange={(event) => setFormData((prev) => ({ ...prev, reason: event.target.value }))} required />
          <textarea className="w-full rounded border px-3 py-2" placeholder="Notes" value={formData.notes} onChange={(event) => setFormData((prev) => ({ ...prev, notes: event.target.value }))} />
          <button type="submit" className="rounded bg-primary px-4 py-2 text-white">Book</button>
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
                <p className="font-medium">{appointment.appointment_date} at {appointment.appointment_time}</p>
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
