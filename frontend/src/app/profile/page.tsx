'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setUser } from '@/store/slices/authSlice';
import { usersApi } from '@/lib/api/users';

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name || '');
      setLastName(user.last_name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      setMessage('Please log in first.');
      return;
    }

    try {
      const response = await usersApi.updateProfile(user.id, {
        firstName,
        lastName,
        phone,
      });
      const updatedUser = response.data?.data;
      dispatch(setUser(updatedUser));
      setMessage('Profile updated successfully.');
    } catch (error) {
      setMessage('Failed to update profile.');
    }
  };

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow">
        <input className="w-full rounded border px-3 py-2" value={firstName} onChange={(event) => setFirstName(event.target.value)} placeholder="First name" />
        <input className="w-full rounded border px-3 py-2" value={lastName} onChange={(event) => setLastName(event.target.value)} placeholder="Last name" />
        <input className="w-full rounded border px-3 py-2" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone" />
        <button type="submit" className="rounded bg-primary px-4 py-2 text-white">Save profile</button>
        {message ? <p className="text-sm text-slate-600">{message}</p> : null}
      </form>
    </main>
  );
}
