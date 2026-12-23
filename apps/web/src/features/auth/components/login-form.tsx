'use client';

import { useTranslation } from 'react-i18next';

import { useLoginForm } from '@repo/client';

import { Text } from '@/components/design-system/text';
import { TextLink } from '@/components/design-system/text-link';
import { FormError } from '@/components/form/form-error';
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
        <TextField
          form={form}
          name="password"
          label={t('fields.password')}
          type="password"
          autoComplete="current-password"
        />
        <SubmitButton
          isPending={isPending}
          label={t('login.submit')}
          pendingLabel={t('login.submitting')}
        />
        <div className="text-center">
          <Text size="sm" tone="muted">
            {t('login.noAccount')}{' '}
            <TextLink href={routes.register()}>{t('register.link')}</TextLink>
          </Text>
        </div>
        <div className="text-center">
          <TextLink href={routes.forgotPassword()} size="sm" tone="muted">
            {t('forgot.link')}
          </TextLink>
        </div>
      </FieldGroup>
    </form>
  );
}
