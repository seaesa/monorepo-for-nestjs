import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { useRegisterForm } from '@repo/client';

import { Text } from '@/components/design-system/text';
import { FormError } from '@/components/form/form-error';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { routes } from '@/lib/routes';

export function RegisterForm() {
  const { t } = useTranslation('auth');
  const { form, onSubmit, isPending } = useRegisterForm();

  return (
    <View className="gap-4">
      <Text variant="h3">{t('register.title')}</Text>
      <TextField form={form} name="name" label={t('fields.name')} autoComplete="name" />
      <TextField
        form={form}
        name="email"
        label={t('fields.email')}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
      />
      <TextField
        form={form}
        name="password"
        label={t('fields.password')}
        secureTextEntry
        autoComplete="new-password"
      />
      <TextField
        form={form}
        name="confirmPassword"
        label={t('fields.confirmPassword')}
        secureTextEntry
        autoComplete="new-password"
      />
      <FormError form={form} />
      <Button disabled={isPending} onPress={() => void onSubmit()}>
        <Text>{t('register.submit')}</Text>
      </Button>
      <Link href={routes.login()} className="text-center text-sm text-muted-foreground">
        {t('register.hasAccount')} {t('login.submit')}
      </Link>
    </View>
  );
}
