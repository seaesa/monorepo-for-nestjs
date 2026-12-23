'use client';

import { useTranslation } from 'react-i18next';

import { useRegisterForm } from '@repo/client';

import { Text } from '@/components/design-system/text';
import { TextLink } from '@/components/design-system/text-link';
import { FormError } from '@/components/form/form-error';
import { SubmitButton } from '@/components/form/submit-button';
import { TextField } from '@/components/form/text-field';
import { FieldGroup } from '@/components/ui/field';
import { routes } from '@/lib/routes';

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
        <TextField
          form={form}
          name="password"
          label={t('fields.password')}
          type="password"
          autoComplete="new-password"
        />
        <TextField
          form={form}
          name="confirmPassword"
          label={t('fields.confirmPassword')}
          type="password"
          autoComplete="new-password"
        />
        <SubmitButton
          isPending={isPending}
          label={t('register.submit')}
          pendingLabel={t('register.submitting')}
        />
        <div className="text-center">
          <Text size="sm" tone="muted">
            {t('register.hasAccount')}{' '}
            <TextLink href={routes.login()}>{t('login.submit')}</TextLink>
          </Text>
        </div>
      </FieldGroup>
    </form>
  );
}
