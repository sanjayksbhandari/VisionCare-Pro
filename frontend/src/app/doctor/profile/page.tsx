'use client';

import { FormEvent, useEffect, useState } from 'react';
import { getApiErrorMessage } from '@/lib/api/errors';
import { doctorsApi } from '@/lib/api/doctors';
import { USER_ROLES } from '@/lib/auth/roles';
import { useDoctorProfile } from '@/hooks/useDoctorProfile';
import { useRequireRole } from '@/hooks/useRequireRole';

export default function DoctorProfilePage() {
  const { isReady } = useRequireRole([USER_ROLES.DOCTOR], '/doctor/profile');
  const { doctor, doctorId, reload } = useDoctorProfile(isReady);
  const [formData, setFormData] = useState({
    specialization: '',
    consultation_fee: '',
    experience_years: '',
    bio: '',
  });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!doctor) {
      return;
    }

    setFormData({
      specialization: doctor.specialization || '',
      consultation_fee: doctor.consultation_fee?.toString() || '',
      experience_years: doctor.experience_years?.toString() || '',
      bio: doctor.bio || '',
    });
  }, [doctor]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!doctorId) {
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      await doctorsApi.updateProfile(doctorId, {
        specialization: formData.specialization,
        consultation_fee: Number(formData.consultation_fee),
        experience_years: Number(formData.experience_years),
        bio: formData.bio,
      });
      setMessage('Doctor profile updated successfully.');
      await reload();
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to update doctor profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (!isReady) {
    return <main className="mx-auto max-w-3xl p-8">Loading profile...</main>;
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold text-slate-900">Doctor Profile</h1>
      <p className="mt-2 text-slate-600">Update your professional details visible to patients.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl border bg-white p-6 shadow-sm">
        <div>
          <label htmlFor="specialization" className="mb-1 block text-sm font-medium">
            Specialization
          </label>
          <input
            id="specialization"
            required
            value={formData.specialization}
            onChange={(event) =>
              setFormData((current) => ({ ...current, specialization: event.target.value }))
            }
            className="w-full rounded border px-3 py-2"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="consultation_fee" className="mb-1 block text-sm font-medium">
              Consultation fee (INR)
            </label>
            <input
              id="consultation_fee"
              type="number"
              min="0"
              required
              value={formData.consultation_fee}
              onChange={(event) =>
                setFormData((current) => ({ ...current, consultation_fee: event.target.value }))
              }
              className="w-full rounded border px-3 py-2"
            />
          </div>
          <div>
            <label htmlFor="experience_years" className="mb-1 block text-sm font-medium">
              Experience (years)
            </label>
            <input
              id="experience_years"
              type="number"
              min="0"
              required
              value={formData.experience_years}
              onChange={(event) =>
                setFormData((current) => ({ ...current, experience_years: event.target.value }))
              }
              className="w-full rounded border px-3 py-2"
            />
          </div>
        </div>

        <div>
          <label htmlFor="bio" className="mb-1 block text-sm font-medium">
            Bio
          </label>
          <textarea
            id="bio"
            rows={4}
            value={formData.bio}
            onChange={(event) => setFormData((current) => ({ ...current, bio: event.target.value }))}
            className="w-full rounded border px-3 py-2"
          />
        </div>

        {message ? <p className="text-sm text-slate-700">{message}</p> : null}

        <button
          type="submit"
          disabled={saving}
          className="rounded bg-primary px-4 py-2 font-medium text-white disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save profile'}
        </button>
      </form>
    </main>
  );
}
