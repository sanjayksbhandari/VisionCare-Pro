'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api/auth';
import { clearSession, getAccessToken, getRefreshToken } from '@/lib/auth/session';
import { useAppDispatch } from '@/store/hooks';
import { clearAuth } from '@/store/slices/authSlice';
import { clearCart } from '@/store/slices/cartSlice';

export function useLogout() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  return useCallback(async () => {
    const accessToken = getAccessToken();
    const refreshToken = getRefreshToken();

    try {
      if (accessToken && refreshToken) {
        await authApi.logout({ accessToken, refreshToken });
      }
    } catch {
      // Clear local session even if the server call fails (expired token, network, etc.)
    }

    clearSession();
    dispatch(clearAuth());
    dispatch(clearCart());
    router.push('/login');
  }, [dispatch, router]);
}
