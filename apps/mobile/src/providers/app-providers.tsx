import { QueryClientProvider } from '@tanstack/react-query';
import { getLocales } from 'expo-localization';
import { I18nextProvider } from 'react-i18next';
import { Alert } from 'react-native';
import { Uniwind } from 'uniwind';

import {
  configureClient,
  createAppI18n,
  createQueryClient,
  usePreferencesStore,
  useRealtimeConnection,
} from '@repo/client';
import { resolveLocale } from '@repo/i18n';

import { env } from '@/lib/env';
import { secureStorage } from '@/lib/storage';

configureClient({
  apiUrl: env.EXPO_PUBLIC_API_URL,
  auth: { mode: 'bearer', tokenStorage: secureStorage },
});
// First launch follows the device language; a choice made in Settings is persisted over it.
usePreferencesStore.setState({ locale: resolveLocale(getLocales().map((l) => l.languageTag)) });

Uniwind.setTheme(usePreferencesStore.getState().theme);
usePreferencesStore.subscribe((state, previous) => {
  if (state.theme !== previous.theme) Uniwind.setTheme(state.theme);
});

const i18n = createAppI18n();
const queryClient = createQueryClient({ onError: (message) => Alert.alert(message) });

function Realtime() {
  useRealtimeConnection();
  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <Realtime />
        {children}
      </I18nextProvider>
    </QueryClientProvider>
  );
}
