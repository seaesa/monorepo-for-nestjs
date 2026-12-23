'use client';

import { useTranslation } from 'react-i18next';

import { useForgotPasswordForm } from '@repo/client';

import { TextLink } from '@/components/design-system/text-link';
import { FormCard } from '@/components/form/form-card';
import { FormError } from '@/components/form/form-error';
import { FormNotice } from '@/components/form/form-notice';
import { SubmitButton } from '@/components/form/submit-button';
import { TextField } from '@/components/form/text-field';
import { FieldGroup } from '@/components/ui/field';
import { routes } from '@/lib/routes';

export function ForgotPasswordForm() {
  const { t } = useTranslation('auth');
  const { form, onSubmit, isPending, sentTo } = useForgotPasswordForm();

  if (sentTo) {
    return (
      <FormNotice
        title={t('forgot.sentTitle')}
        description={t('forgot.sentDescription', { email: sentTo })}
        actionLabel={t('forgot.backToLogin')}
        href={routes.login()}
        variant="outline"
      />
    );
  }

  return (
    <FormCard title={t('forgot.title')} description={t('forgot.description')}>
      <form onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <FormError form={form} />
          <TextField
            form={form}
            name="email"
            label={t('fields.email')}
            type="email"
            autoComplete="email"
          />
          <SubmitButton
            isPending={isPending}
            label={t('forgot.submit')}
            pendingLabel={t('forgot.submitting')}
          />
          <div className="text-center">
            <TextLink href={routes.login()} size="sm" tone="muted">
              {t('forgot.backToLogin')}
            </TextLink>
          </div>
        </FieldGroup>
      </form>
    </FormCard>
  );
}
