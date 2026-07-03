'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setUser } from '@/store/slices/authSlice';
import { authApi } from '@/lib/api/auth';
import { getApiErrorMessage, isUnauthorizedError } from '@/lib/api/errors';
import { usersApi } from '@/lib/api/users';
import { buildLoginUrl, clearSession } from '@/lib/auth/session';
import { useRequireAuth } from '@/hooks/useRequireAuth';

export default function ProfilePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { isReady } = useRequireAuth('/profile');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const loadProfile = async () => {
      try {
        const response = await authApi.me();
        const currentUser = response.data?.data;
        if (!currentUser) {
          return;
        }

        dispatch(setUser(currentUser));
        setFirstName(currentUser.first_name || currentUser.firstName || '');
        setLastName(currentUser.last_name || currentUser.lastName || '');
        setPhone(currentUser.phone || '');
      } catch (error) {
        if (isUnauthorizedError(error)) {
          clearSession();
          router.replace(buildLoginUrl('/profile'));
          return;
        }
        setMessage(getApiErrorMessage(error, 'Failed to load profile.'));
      }
    };

    loadProfile();
  }, [dispatch, isReady, router]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      setMessage('Please log in first.');
      return;
    }

    const payload: Record<string, string> = {
      firstName,
      lastName,
    };

    if (phone.trim()) {
      payload.phone = phone.trim();
    }

    try {
      const response = await usersApi.updateProfile(user.id, payload);
      const updatedUser = response.data?.data;
      dispatch(setUser(updatedUser));
      setFirstName(updatedUser.first_name || updatedUser.firstName || firstName);
      setLastName(updatedUser.last_name || updatedUser.lastName || lastName);
      setPhone(updatedUser.phone || '');
      setMessage('Profile updated successfully.');
    } catch (error) {
      if (isUnauthorizedError(error)) {
        clearSession();
        router.replace(buildLoginUrl('/profile'));
        return;
      }
      setMessage(getApiErrorMessage(error, 'Failed to update profile.'));
    }
  };

  if (!isReady) {
    return (
      <main className="mx-auto max-w-2xl p-8">
        <p className="text-sm text-slate-600">Checking your session...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow">
        <input className="w-full rounded border px-3 py-2" value={firstName} onChange={(event) => setFirstName(event.target.value)} placeholder="First name" required />
        <input className="w-full rounded border px-3 py-2" value={lastName} onChange={(event) => setLastName(event.target.value)} placeholder="Last name" required />
        <input className="w-full rounded border px-3 py-2" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Mobile (e.g. 9990465087)" />
        <button type="submit" className="rounded bg-primary px-4 py-2 text-white">Save profile</button>
        {message ? <p className="text-sm text-slate-600">{message}</p> : null}
      </form>
    </main>
  );
}
