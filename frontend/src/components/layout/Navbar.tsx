'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useAppSelector } from '@/store/hooks';

export function Navbar() {
  const { user } = useAppSelector((state) => state.auth);
  const cartItems = useAppSelector((state) => state.cart.items);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between p-4">
        <Link href="/" className="text-xl font-bold text-slate-900">
          VisionCare Pro
        </Link>

        <div className="flex items-center gap-4 text-sm">
          <Link href="/appointments">Appointments</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/orders">Orders</Link>
          <Link href="/cart" className="font-semibold">
            Cart ({cartCount})
          </Link>
          {user ? <Link href="/profile">{user.email}</Link> : <Link href="/login">Login</Link>}
        </div>
      </nav>
    </header>
  );
}
