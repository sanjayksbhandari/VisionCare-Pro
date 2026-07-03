'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { MouseEvent, ReactNode } from 'react';
import { buildLoginUrl, hasSession } from '@/lib/auth/session';
import { useAppSelector } from '@/store/hooks';

type AuthLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
};

export function AuthLink({ href, className, children }: AuthLinkProps) {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (user || hasSession()) {
      return;
    }

    event.preventDefault();
    router.push(buildLoginUrl(href));
  };

  return (
    <Link href={href} className={className} onClick={handleClick}>
      {children}
    </Link>
  );
}
