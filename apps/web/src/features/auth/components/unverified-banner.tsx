'use client';

import { useTranslation } from 'react-i18next';

import { useAuthStore, useMeQuery, useResendVerificationMutation } from '@repo/client';

import { Text } from '@/components/design-system/text';
import { Alert, AlertDescription, AlertTitle } from '@/components/reui/alert';
import { Button } from '@/components/ui/button';

/** Asks an account that has not confirmed its address to do so. */
export function UnverifiedBanner() {
  const { t } = useTranslation('auth');
  // Asks again when the window gets focus: the address is confirmed in another tab.
  useMeQuery();
  const user = useAuthStore((s) => s.user);
  const resend = useResendVerificationMutation();

  if (!user || user.emailVerifiedAt) return null;

  return (
    <div className="p-4 md:px-6">
      <Alert>
        <AlertTitle>{t('banner.title')}</AlertTitle>
        <AlertDescription>
          <div className="mb-3">
            <Text size="sm">{t('banner.description', { email: user.email })}</Text>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={resend.isPending}
            onClick={() => resend.mutate({ email: user.email })}
          >
            {t(resend.isSuccess ? 'banner.resent' : 'banner.resend')}
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}
