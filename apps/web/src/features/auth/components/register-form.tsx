'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';

import { useRegisterForm } from '@repo/client';

import { FormError } from '@/components/form/form-error';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { routes } from '@/lib/routes';

import { AuthCard } from './auth-card';

export function RegisterForm() {
  const { t } = useTranslation('auth');
  const { form, onSubmit, isPending } = useRegisterForm();

  return (
    <AuthCard
      title={t('register.title')}
      footer={
        <>
          {t('register.hasAccount')}&nbsp;
          <Link href={routes.login()} className="text-foreground underline">
            {t('login.submit')}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate>
        <FieldGroup>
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
          <FormError form={form} />
          <Button type="submit" disabled={isPending}>
            {t('register.submit')}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
