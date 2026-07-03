'use client';

import { useEffect } from 'react';
import { authApi } from '@/lib/api/auth';
import { isUnauthorizedError } from '@/lib/api/errors';
import { clearSession, getAccessToken, getRefreshToken } from '@/lib/auth/session';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearAuth, setAuth } from '@/store/slices/authSlice';

export function AuthBootstrap() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  useEffect(() => {
    const token = getAccessToken();
    if (!token || user) {
      return;
    }

    const hydrateSession = async () => {
      try {
        const response = await authApi.me();
        const currentUser = response.data?.data;
        if (!currentUser) {
          throw new Error('Missing user profile');
        }

        dispatch(
          setAuth({
            user: currentUser,
            accessToken: token,
            refreshToken: getRefreshToken() || '',
          })
        );
      } catch (error) {
        if (isUnauthorizedError(error)) {
          clearSession();
          dispatch(clearAuth());
        }
      }
    };

    hydrateSession();
  }, [dispatch, user]);

  return null;
}
