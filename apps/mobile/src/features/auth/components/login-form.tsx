import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { useLoginForm } from '@repo/client';

import { Text } from '@/components/design-system/text';
import { FormError } from '@/components/form/form-error';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { routes } from '@/lib/routes';

export function LoginForm() {
  const { t } = useTranslation('auth');
  const { form, onSubmit, isPending } = useLoginForm();

  return (
    <View className="gap-4">
      <Text variant="h3">{t('login.title')}</Text>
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
        autoComplete="current-password"
      />
      <FormError form={form} />
      <Button disabled={isPending} onPress={() => void onSubmit()}>
        <Text>{t('login.submit')}</Text>
      </Button>
      <Link href={routes.register()} className="text-muted-foreground text-center text-sm">
        {t('login.noAccount')} {t('register.submit')}
      </Link>
    </View>
  );
}
