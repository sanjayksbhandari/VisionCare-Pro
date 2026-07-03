'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getDashboardPath } from '@/lib/auth/roles';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAppSelector } from '@/store/hooks';

export function useRequireRole(allowedRoles: string[], redirectPath: string) {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const { isReady, isAuthenticated } = useRequireAuth(redirectPath);
  const [roleReady, setRoleReady] = useState(false);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    if (!user) {
      setRoleReady(false);
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace(getDashboardPath(user.role));
      setRoleReady(false);
      return;
    }

    setRoleReady(true);
  }, [allowedRoles, isReady, router, user]);

  return {
    isReady: isReady && roleReady,
    isAuthenticated,
    user,
  };
}
