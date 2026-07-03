'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { buildLoginUrl, hasSession } from '@/lib/auth/session';
import { useAppSelector } from '@/store/hooks';

export function useRequireAuth(redirectPath: string) {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (user || hasSession()) {
      setIsReady(true);
      return;
    }

    router.replace(buildLoginUrl(redirectPath));
  }, [redirectPath, router, user]);

  return {
    isReady,
    isAuthenticated: Boolean(user || hasSession()),
  };
}
