'use client';

import { useTranslation } from 'react-i18next';

import { useResetPasswordForm } from '@repo/client';

import { FormCard } from '@/components/form/form-card';
import { FormError } from '@/components/form/form-error';
import { FormNotice } from '@/components/form/form-notice';
import { PasswordField } from '@/components/form/password-field';
import { SubmitButton } from '@/components/form/submit-button';
import { FieldGroup } from '@/components/ui/field';
import { routes } from '@/lib/routes';

export function ResetPasswordForm({ token }: { token: string }) {
  const { t } = useTranslation('auth');
  const { form, onSubmit, isPending, isDone } = useResetPasswordForm(token);

  if (!token) {
    return (
      <FormNotice
        title={t('reset.title')}
        description={t('reset.invalidLink')}
        actionLabel={t('reset.requestNew')}
        href={routes.forgotPassword()}
        variant="outline"
      />
    );
  }

  if (isDone) {
    return (
      <FormNotice
        title={t('reset.doneTitle')}
        description={t('reset.done')}
        actionLabel={t('forgot.backToLogin')}
        href={routes.login()}
      />
    );
  }

  return (
    <FormCard title={t('reset.title')} description={t('reset.description')}>
      <form onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <FormError form={form} />
          <PasswordField
            form={form}
            name="password"
            label={t('fields.password')}
            autoComplete="new-password"
          />
          <PasswordField
            form={form}
            name="confirmPassword"
            label={t('fields.confirmPassword')}
            autoComplete="new-password"
          />
          <SubmitButton
            isPending={isPending}
            label={t('reset.submit')}
            pendingLabel={t('reset.submitting')}
          />
        </FieldGroup>
      </form>
    </FormCard>
  );
}
