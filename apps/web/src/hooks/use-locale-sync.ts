import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { usePreferencesStore } from '@repo/client';

import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE_SECONDS } from '@/lib/cookies';

/** Mirrors the chosen locale into the cookie and <html lang>, then re-renders server components. */
export function useLocaleSync() {
  const router = useRouter();
  useEffect(
    () =>
      usePreferencesStore.subscribe((state, previous) => {
        if (state.locale === previous.locale) return;
        document.cookie = `${LOCALE_COOKIE}=${state.locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE_SECONDS}; samesite=lax`;
        document.documentElement.lang = state.locale;
        // Server components rendered text in the old language.
        router.refresh();
      }),
    [router],
  );
}
