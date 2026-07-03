'use client';

import Link from 'next/link';
import { AuthLink } from '@/components/auth/AuthLink';

export function HomeActions() {
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <AuthLink href="/appointments" className="rounded bg-primary px-4 py-2 text-white">
        Manage Appointments
      </AuthLink>
      <Link href="/shop" className="rounded bg-accent px-4 py-2 text-white">
        Shop Products
      </Link>
      <Link href="/orders" className="rounded border px-4 py-2">
        Track Orders
      </Link>
    </div>
  );
}
