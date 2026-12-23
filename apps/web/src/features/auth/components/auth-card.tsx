'use client';

import { useTranslation } from 'react-i18next';

import { Text } from '@/components/design-system/text';
import { TextLink } from '@/components/design-system/text-link';
import { FormCard } from '@/components/form/form-card';
import { routes } from '@/lib/routes';

import { LoginForm } from './login-form';
import { RegisterForm } from './register-form';

/** Card wrapper so auth pages (server components) stay free of client-only i18n hooks. */
export function AuthCard({ variant }: { variant: 'login' | 'register' }) {
  const { t } = useTranslation('auth');
  const isLogin = variant === 'login';
  return (
    <FormCard
      title={t(`${variant}.title`)}
      description={t(`${variant}.description`)}
      footer={
        <Text size="sm" tone="muted">
          {t(isLogin ? 'login.noAccount' : 'register.hasAccount')}{' '}
          <TextLink
            href={isLogin ? routes.register() : routes.login()}
            tone="primary"
            weight="medium"
            isSubtle
          >
            {t(isLogin ? 'register.link' : 'login.submit')}
          </TextLink>
        </Text>
      }
    >
      {isLogin ? <LoginForm /> : <RegisterForm />}
    </FormCard>
  );
}
