'use client';

import Link from 'next/link';
import { FormEvent, Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/lib/api/auth';
import { getLoginErrorMessage } from '@/lib/api/errors';
import { buildRegisterUrl, getSafeRedirectPath, setSession } from '@/lib/auth/session';
import { getPostLoginRedirect } from '@/lib/auth/roles';
import { useAppDispatch } from '@/store/hooks';
import { setAuth } from '@/store/slices/authSlice';

function LoginForm() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirectPath(searchParams.get('redirect'), '/');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authApi.login({ email, password });
      const payload = response.data?.data;

      if (!payload?.accessToken || !payload?.refreshToken || !payload?.user) {
        setError('Login succeeded but the server returned an unexpected response.');
        return;
      }

      dispatch(
        setAuth({
          user: payload.user,
          accessToken: payload.accessToken,
          refreshToken: payload.refreshToken,
        })
      );

      setSession(payload.accessToken, payload.refreshToken);
      router.push(getPostLoginRedirect(payload.user.role, redirectTo));
    } catch (submitError) {
      setError(getLoginErrorMessage(submitError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-semibold">Login</h1>
      {redirectTo !== '/' ? (
        <p className="mt-2 text-sm text-slate-600">Sign in to continue to {redirectTo}.</p>
      ) : null}
      {redirectTo === '/appointments' ? (
        <p className="mt-2 text-sm text-slate-500">
          A free account lets us send appointment confirmations and reminders to your phone and email.
        </p>
      ) : null}
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded border px-3 py-2"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded border px-3 py-2"
          />
        </div>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-primary px-4 py-2 font-medium text-white disabled:opacity-60"
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        Don&apos;t have an account?{' '}
        <Link href={buildRegisterUrl(redirectTo)} className="text-primary underline">
          Register
        </Link>
      </p>
    </>
  );
}

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-md p-8">
      <Suspense fallback={<p className="text-sm text-slate-600">Loading login...</p>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
