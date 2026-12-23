'use client';

import { useTranslation } from 'react-i18next';

import { useLoginForm } from '@repo/client';

import { TextLink } from '@/components/design-system/text-link';
import { FormError } from '@/components/form/form-error';
import { PasswordField } from '@/components/form/password-field';
import { SubmitButton } from '@/components/form/submit-button';
import { TextField } from '@/components/form/text-field';
import { FieldGroup } from '@/components/ui/field';
import { routes } from '@/lib/routes';

export function LoginForm() {
  const { t } = useTranslation('auth');
  const { form, onSubmit, isPending } = useLoginForm();

  return (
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
        <PasswordField
          form={form}
          name="password"
          label={t('fields.password')}
          autoComplete="current-password"
          labelAction={
            <TextLink href={routes.forgotPassword()} size="sm" tone="muted" isSubtle>
              {t('forgot.link')}
            </TextLink>
          }
        />
        <SubmitButton
          isPending={isPending}
          label={t('login.submit')}
          pendingLabel={t('login.submitting')}
        />
      </FieldGroup>
    </form>
  );
}
