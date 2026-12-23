'use client';

import { useTranslation } from 'react-i18next';

import { useRegisterForm } from '@repo/client';

import { FormError } from '@/components/form/form-error';
import { PasswordField } from '@/components/form/password-field';
import { SubmitButton } from '@/components/form/submit-button';
import { TextField } from '@/components/form/text-field';
import { FieldGroup } from '@/components/ui/field';

export function RegisterForm() {
  const { t } = useTranslation('auth');
  const { form, onSubmit, isPending } = useRegisterForm();

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <FormError form={form} />
        <TextField form={form} name="name" label={t('fields.name')} autoComplete="name" />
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
          label={t('register.submit')}
          pendingLabel={t('register.submitting')}
        />
      </FieldGroup>
    </form>
  );
}
