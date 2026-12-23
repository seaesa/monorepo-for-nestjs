import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { restoreSession, useAuthStore } from '@repo/client';

import { Text } from '@/components/design-system/text';
import { Button } from '@/components/ui/button';

/** Holds the app back while the server cannot say who is signed in, and offers a retry instead of
 * signing anyone out. */
export function SessionBoundary({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const status = useAuthStore((s) => s.status);
  const [isRetrying, setIsRetrying] = useState(false);

  if (status !== 'unreachable') return children;

  const retry = () => {
    setIsRetrying(true);
    void restoreSession().finally(() => setIsRetrying(false));
  };
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-background p-6">
      <Text tone="muted" className="text-center">
        {t('SERVICE_UNAVAILABLE', { ns: 'errors' })}
      </Text>
      <Button variant="outline" disabled={isRetrying} onPress={retry}>
        <Text>{t(isRetrying ? 'loading' : 'actions.retry')}</Text>
      </Button>
    </View>
  );
}
