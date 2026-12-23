'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { restoreSession, useAuthStore } from '@repo/client';

import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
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
    if ((status === 'signedIn' || status === 'signedOut') && !isAllowed) router.replace(redirectTo);
  }, [status, isAllowed, router, redirectTo]);

  if (status === 'unreachable') return <Unreachable />;

  if (!isAllowed) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner />
      </div>
    );
  }
  return children;
}

/** The server could not say who is signed in: offer a retry instead of signing anyone out. */
function Unreachable() {
  const { t } = useTranslation();
  const [isRetrying, setIsRetrying] = useState(false);
  const retry = () => {
    setIsRetrying(true);
    void restoreSession().finally(() => setIsRetrying(false));
  };
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>{t('error.title')}</EmptyTitle>
          <EmptyDescription>{t('SERVICE_UNAVAILABLE', { ns: 'errors' })}</EmptyDescription>
        </EmptyHeader>
        <Button variant="outline" disabled={isRetrying} onClick={retry}>
          {t(isRetrying ? 'loading' : 'actions.retry')}
        </Button>
      </Empty>
    </div>
  );
}
