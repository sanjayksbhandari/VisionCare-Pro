'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    dateOfBirth: '',
    gender: 'male',
    role: 'patient',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authApi.register(formData);
      router.push('/login');
    } catch (submitError: unknown) {
      setError('Registration failed. Check fields and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Create account</h1>
      <form onSubmit={onSubmit} className="mt-6 grid gap-4 rounded-xl bg-white p-6 shadow md:grid-cols-2">
        <input placeholder="First name" className="rounded border px-3 py-2" value={formData.firstName} onChange={(event) => setFormData((prev) => ({ ...prev, firstName: event.target.value }))} required />
        <input placeholder="Last name" className="rounded border px-3 py-2" value={formData.lastName} onChange={(event) => setFormData((prev) => ({ ...prev, lastName: event.target.value }))} required />
        <input placeholder="Email" type="email" className="rounded border px-3 py-2" value={formData.email} onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))} required />
        <input placeholder="Phone" className="rounded border px-3 py-2" value={formData.phone} onChange={(event) => setFormData((prev) => ({ ...prev, phone: event.target.value }))} required />
        <input placeholder="Date of birth" type="date" className="rounded border px-3 py-2" value={formData.dateOfBirth} onChange={(event) => setFormData((prev) => ({ ...prev, dateOfBirth: event.target.value }))} required />
        <select className="rounded border px-3 py-2" value={formData.gender} onChange={(event) => setFormData((prev) => ({ ...prev, gender: event.target.value }))}>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
        <select className="rounded border px-3 py-2" value={formData.role} onChange={(event) => setFormData((prev) => ({ ...prev, role: event.target.value }))}>
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
        </select>
        <input placeholder="Password" type="password" className="rounded border px-3 py-2 md:col-span-2" value={formData.password} onChange={(event) => setFormData((prev) => ({ ...prev, password: event.target.value }))} required />

        {error ? <p className="text-sm text-red-600 md:col-span-2">{error}</p> : null}

        <button type="submit" disabled={loading} className="rounded bg-primary px-4 py-2 font-medium text-white md:col-span-2 disabled:opacity-60">
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </main>
  );
}
