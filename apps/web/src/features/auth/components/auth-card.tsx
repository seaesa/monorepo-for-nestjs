'use client';

import { useTranslation } from 'react-i18next';

import { FormCard } from '@/components/form/form-card';

import { LoginForm } from './login-form';
import { RegisterForm } from './register-form';

/** Card wrapper so auth pages (server components) stay free of client-only i18n hooks. */
export function AuthCard({ variant }: { variant: 'login' | 'register' }) {
  const { t } = useTranslation('auth');
  return (
    <FormCard title={t(`${variant}.title`)} description={t(`${variant}.description`)}>
      {variant === 'login' ? <LoginForm /> : <RegisterForm />}
    </FormCard>
  );
}
