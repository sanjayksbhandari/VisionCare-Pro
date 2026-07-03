'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '@/lib/api/admin';
import { extractListData } from '@/lib/api/helpers';
import { getApiErrorMessage } from '@/lib/api/errors';
import { USER_ROLES } from '@/lib/auth/roles';
import { useRequireRole } from '@/hooks/useRequireRole';
import type { User } from '@/types/api';

export default function AdminUsersPage() {
  const { isReady } = useRequireRole([USER_ROLES.ADMIN, USER_ROLES.STAFF], '/admin/users');
  const [users, setUsers] = useState<User[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await adminApi.listUsers({ limit: 100 });
      setUsers(extractListData<User>(response.data?.data));
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to load users.'));
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isReady) {
      loadUsers();
    }
  }, [isReady, loadUsers]);

  const toggleUserStatus = async (user: User & { is_active?: boolean }) => {
    setMessage('');

    try {
      if (user.is_active === false) {
        await adminApi.reactivateUser(user.id);
        setMessage('User reactivated.');
      } else {
        await adminApi.deactivateUser(user.id);
        setMessage('User deactivated.');
      }
      await loadUsers();
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to update user status.'));
    }
  };

  if (!isReady) {
    return <main className="mx-auto max-w-6xl p-8">Loading users...</main>;
  }

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-3xl font-bold text-slate-900">User Management</h1>
      <p className="mt-2 text-slate-600">View accounts and activate or deactivate access.</p>

      {message ? <p className="mt-4 text-sm text-slate-700">{message}</p> : null}

      <div className="mt-6 overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={4}>
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={4}>
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const extendedUser = user as User & { is_active?: boolean };
                const isActive = extendedUser.is_active !== false;

                return (
                  <tr key={user.id} className="border-b">
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3 capitalize">{user.role}</td>
                    <td className="px-4 py-3">{isActive ? 'Active' : 'Inactive'}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(extendedUser)}
                        className="rounded border px-2 py-1 text-xs"
                      >
                        {isActive ? 'Deactivate' : 'Reactivate'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
