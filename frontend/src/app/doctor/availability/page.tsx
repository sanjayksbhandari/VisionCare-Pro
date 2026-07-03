'use client';

import { FormEvent, useEffect, useState } from 'react';
import { getApiErrorMessage } from '@/lib/api/errors';
import { doctorsApi, type AvailabilitySlot } from '@/lib/api/doctors';
import { extractListData } from '@/lib/api/helpers';
import { USER_ROLES } from '@/lib/auth/roles';
import { useDoctorProfile } from '@/hooks/useDoctorProfile';
import { useRequireRole } from '@/hooks/useRequireRole';

const DAY_OPTIONS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

type SlotFormRow = AvailabilitySlot & { key: string };

function createEmptySlot(): SlotFormRow {
  return {
    key: crypto.randomUUID(),
    day_of_week: 1,
    start_time: '09:00',
    end_time: '17:00',
  };
}

export default function DoctorAvailabilityPage() {
  const { isReady } = useRequireRole([USER_ROLES.DOCTOR], '/doctor/availability');
  const { doctor, doctorId, reload } = useDoctorProfile(isReady);
  const [slots, setSlots] = useState<SlotFormRow[]>([createEmptySlot()]);
  const [isAvailable, setIsAvailable] = useState(true);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!doctorId) {
      return;
    }

    const loadAvailability = async () => {
      try {
        const response = await doctorsApi.getAvailabilitySlots(doctorId);
        const existingSlots = extractListData<AvailabilitySlot>(response.data?.data);
        if (existingSlots.length > 0) {
          setSlots(
            existingSlots.map((slot) => ({
              ...slot,
              key: slot.id || crypto.randomUUID(),
            }))
          );
        }
      } catch (error) {
        setMessage(getApiErrorMessage(error, 'Unable to load availability slots.'));
      }
    };

    loadAvailability();
  }, [doctorId]);

  useEffect(() => {
    if (doctor) {
      setIsAvailable(Boolean(doctor.is_available));
    }
  }, [doctor]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!doctorId) {
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      await doctorsApi.updateAvailability(doctorId, isAvailable);
      await doctorsApi.setAvailabilitySlots(
        doctorId,
        slots.map(({ day_of_week, start_time, end_time }) => ({
          day_of_week,
          start_time,
          end_time,
        }))
      );
      setMessage('Availability updated successfully.');
      await reload();
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to save availability.'));
    } finally {
      setSaving(false);
    }
  };

  if (!isReady) {
    return <main className="mx-auto max-w-3xl p-8">Loading availability...</main>;
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold text-slate-900">Availability</h1>
      <p className="mt-2 text-slate-600">Control when patients can book appointments with you.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-6 rounded-xl border bg-white p-6 shadow-sm">
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(event) => setIsAvailable(event.target.checked)}
          />
          Accepting new appointments
        </label>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Weekly slots</h2>
            <button
              type="button"
              onClick={() => setSlots((current) => [...current, createEmptySlot()])}
              className="rounded border px-3 py-1 text-sm"
            >
              Add slot
            </button>
          </div>

          {slots.map((slot, index) => (
            <div key={slot.key} className="grid gap-3 rounded border p-4 md:grid-cols-4">
              <select
                value={slot.day_of_week}
                onChange={(event) =>
                  setSlots((current) =>
                    current.map((row, rowIndex) =>
                      rowIndex === index
                        ? { ...row, day_of_week: Number(event.target.value) }
                        : row
                    )
                  )
                }
                className="rounded border px-3 py-2"
              >
                {DAY_OPTIONS.map((day) => (
                  <option key={day.value} value={day.value}>
                    {day.label}
                  </option>
                ))}
              </select>
              <input
                type="time"
                value={slot.start_time}
                onChange={(event) =>
                  setSlots((current) =>
                    current.map((row, rowIndex) =>
                      rowIndex === index ? { ...row, start_time: event.target.value } : row
                    )
                  )
                }
                className="rounded border px-3 py-2"
              />
              <input
                type="time"
                value={slot.end_time}
                onChange={(event) =>
                  setSlots((current) =>
                    current.map((row, rowIndex) =>
                      rowIndex === index ? { ...row, end_time: event.target.value } : row
                    )
                  )
                }
                className="rounded border px-3 py-2"
              />
              <button
                type="button"
                onClick={() =>
                  setSlots((current) => current.filter((_, rowIndex) => rowIndex !== index))
                }
                className="rounded border px-3 py-2 text-sm"
                disabled={slots.length === 1}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {message ? <p className="text-sm text-slate-700">{message}</p> : null}

        <button
          type="submit"
          disabled={saving}
          className="rounded bg-primary px-4 py-2 font-medium text-white disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save availability'}
        </button>
      </form>
    </main>
  );
}
