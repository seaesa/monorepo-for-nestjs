'use client';

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { useVerifyEmailMutation } from '@repo/client';
import { translateError } from '@repo/i18n';

import { Text } from '@/components/design-system/text';
import { FormNotice } from '@/components/form/form-notice';
import { Card, CardContent } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { routes } from '@/lib/routes';

export function VerifyEmail({ token }: { token: string }) {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const { mutate, isSuccess, error } = useVerifyEmailMutation();
  // The link works once; an effect that runs again must not send it again.
  const sentTokenRef = useRef<string>(null);

  useEffect(() => {
    if (sentTokenRef.current === token) return;
    sentTokenRef.current = token;
    mutate({ token });
  }, [mutate, token]);

  if (error || isSuccess) {
    return (
      <FormNotice
        title={t(error ? 'verify.failedTitle' : 'verify.doneTitle')}
        description={error ? translateError(tCommon, error) : t('verify.done')}
        actionLabel={t('verify.continue')}
        href={routes.overview()}
        variant={error ? 'outline' : 'default'}
      />
    );
  }

  return (
    <Card>
      <CardContent className="flex items-center justify-center gap-2 py-10 text-sm">
        <Spinner />
        <Text size="sm" as="span" tone="muted">
          {t('verify.pending')}
        </Text>
      </CardContent>
    </Card>
  );
}
