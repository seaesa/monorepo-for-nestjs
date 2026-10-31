'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAuthStore } from '@repo/client';

import { Spinner } from '@/components/ui/spinner';

/**
 * Sessions live in httpOnly cookies the browser cannot read, so who is signed in is only known
 * after `restoreSession()` asks the API. Until then render a spinner, never the wrong screen.
 */
export function SessionGate({
  require,
  redirectTo,
  children,
}: {
  require: 'signedIn' | 'signedOut';
  redirectTo: Route;
  children: React.ReactNode;
}) {
  const status = useAuthStore((s) => s.status);
  const router = useRouter();
  const isAllowed = status === require;

  useEffect(() => {
    if (status !== 'unknown' && !isAllowed) router.replace(redirectTo);
  }, [status, isAllowed, router, redirectTo]);

  if (!isAllowed) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner />
      </div>
    );
  }
  return children;
}
