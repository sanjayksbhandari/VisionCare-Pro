'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { AuthLink } from '@/components/auth/AuthLink';
import { useLogout } from '@/hooks/useLogout';
import { getDashboardPath, getNavItems } from '@/lib/auth/roles';
import { hasSession } from '@/lib/auth/session';
import { useAppSelector } from '@/store/hooks';

export function Navbar() {
  const { user } = useAppSelector((state) => state.auth);
  const cartItems = useAppSelector((state) => state.cart.items);
  const logout = useLogout();
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    setSessionReady(true);
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const isLoggedIn = sessionReady && (Boolean(user) || hasSession());
  const navItems = getNavItems(isLoggedIn ? user?.role : undefined);
  const homeHref = isLoggedIn ? getDashboardPath(user?.role) : '/';

  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between p-4">
        <Link href={homeHref} className="text-xl font-bold text-slate-900">
          VisionCare Pro
        </Link>

        <div className="flex flex-wrap items-center justify-end gap-3 text-sm">
          {navItems.map((item) => {
            const label =
              item.showCartCount && isLoggedIn ? `${item.label} (${cartCount})` : item.label;

            if (item.href === '/login') {
              return (
                <Link key={item.href} href={item.href}>
                  {label}
                </Link>
              );
            }

            if (item.href === '/appointments' || item.href.startsWith('/doctor')) {
              return (
                <AuthLink key={item.href} href={item.href}>
                  {label}
                </AuthLink>
              );
            }

            if (item.href.startsWith('/admin') || item.href.startsWith('/patient')) {
              return (
                <AuthLink key={item.href} href={item.href}>
                  {label}
                </AuthLink>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={item.showCartCount ? 'font-semibold' : undefined}
              >
                {label}
              </Link>
            );
          })}

          {isLoggedIn ? (
            <button
              type="button"
              onClick={() => logout()}
              className="rounded border border-slate-300 px-3 py-1 text-slate-700 hover:bg-slate-50"
            >
              Logout
            </button>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
