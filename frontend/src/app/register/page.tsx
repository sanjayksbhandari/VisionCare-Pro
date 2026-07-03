'use client';

import Link from 'next/link';
import { FormEvent, Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/lib/api/auth';
import { getRegisterErrorMessage } from '@/lib/api/errors';
import { buildLoginUrl, getSafeRedirectPath } from '@/lib/auth/session';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirectPath(searchParams.get('redirect'), '/');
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
      router.push(buildLoginUrl(redirectTo));
    } catch (submitError) {
      setError(getRegisterErrorMessage(submitError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-semibold">Create account</h1>
      {redirectTo !== '/' ? (
        <p className="mt-2 text-sm text-slate-600">
          Create an account to continue to {redirectTo}.
        </p>
      ) : null}
      {redirectTo === '/appointments' ? (
        <p className="mt-2 text-sm text-slate-500">
          Registration takes about a minute. Your mobile number is used for appointment SMS updates.
        </p>
      ) : null}
      <form onSubmit={onSubmit} className="mt-6 grid gap-4 rounded-xl bg-white p-6 shadow md:grid-cols-2">
        <input placeholder="First name" className="rounded border px-3 py-2" value={formData.firstName} onChange={(event) => setFormData((prev) => ({ ...prev, firstName: event.target.value }))} required />
        <input placeholder="Last name" className="rounded border px-3 py-2" value={formData.lastName} onChange={(event) => setFormData((prev) => ({ ...prev, lastName: event.target.value }))} required />
        <input placeholder="Email (used to sign in)" type="email" className="rounded border px-3 py-2 md:col-span-2" value={formData.email} onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))} required />
        <input placeholder="Mobile (e.g. 9990465087 or +919990465087)" className="rounded border px-3 py-2 md:col-span-2" value={formData.phone} onChange={(event) => setFormData((prev) => ({ ...prev, phone: event.target.value }))} required />
        <input placeholder="Date of birth" type="date" className="rounded border px-3 py-2" value={formData.dateOfBirth} onChange={(event) => setFormData((prev) => ({ ...prev, dateOfBirth: event.target.value }))} required />
        <select className="rounded border px-3 py-2" value={formData.gender} onChange={(event) => setFormData((prev) => ({ ...prev, gender: event.target.value }))}>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
          <option value="prefer_not_to_say">Prefer not to say</option>
        </select>
        <select className="rounded border px-3 py-2" value={formData.role} onChange={(event) => setFormData((prev) => ({ ...prev, role: event.target.value }))}>
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
        </select>
        <div className="md:col-span-2">
          <input placeholder="Password" type="password" className="w-full rounded border px-3 py-2" value={formData.password} onChange={(event) => setFormData((prev) => ({ ...prev, password: event.target.value }))} required />
          <p className="mt-1 text-xs text-slate-500">
            Use at least 8 characters with uppercase, lowercase, a number, and a special character (@$!%*?&amp;).
          </p>
        </div>

        {error ? <p className="text-sm text-red-600 md:col-span-2">{error}</p> : null}

        <button type="submit" disabled={loading} className="rounded bg-primary px-4 py-2 font-medium text-white md:col-span-2 disabled:opacity-60">
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        Already have an account?{' '}
        <Link href={buildLoginUrl(redirectTo)} className="text-primary underline">
          Log in
        </Link>
      </p>
    </>
  );
}

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <Suspense fallback={<p className="text-sm text-slate-600">Loading registration...</p>}>
        <RegisterForm />
      </Suspense>
    </main>
  );
}
