'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { toast } from 'sonner';

import {
  configureClient,
  createAppI18n,
  createQueryClient,
  loadPreferences,
  restoreSession,
  usePreferencesStore,
  useRealtimeConnection,
} from '@repo/client';
import type { Locale } from '@repo/contracts';

import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { useLocaleSync } from '@/hooks/use-locale-sync';
import { env } from '@/lib/env';

configureClient({ apiUrl: env.NEXT_PUBLIC_API_URL, auth: { mode: 'cookie' } });

/** One toast per message: three failed clicks are not three toasts. */
const showError = (message: string) => toast.error(message, { id: message });

function Session() {
  useRealtimeConnection();
  useLocaleSync();
  useEffect(() => {
    void restoreSession();
  }, []);
  return null;
}

export function Providers({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const [queryClient] = useState(() => createQueryClient({ onError: showError }));
  const [i18n] = useState(() => {
    usePreferencesStore.setState({ locale });
    return createAppI18n(locale);
  });

  useEffect(() => {
    void loadPreferences(localStorage, { locale });
  }, [locale]);

  return (
    <NuqsAdapter>
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={i18n}>
          <ThemeProvider>
            <Session />
            {children}
            <Toaster richColors position="top-right" />
          </ThemeProvider>
        </I18nextProvider>
      </QueryClientProvider>
    </NuqsAdapter>
  );
}
