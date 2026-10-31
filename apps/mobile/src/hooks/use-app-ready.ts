import { useEffect, useState } from 'react';

import { loadPreferences, restoreSession, useAuthStore } from '@repo/client';

import { appStorage } from '@/lib/storage';

/** True once saved preferences and the stored session have been read. Keep the splash until then. */
export function useAppReady(): boolean {
  const [arePreferencesReady, setArePreferencesReady] = useState(false);
  const isSessionKnown = useAuthStore((s) => s.status !== 'unknown');

  useEffect(() => {
    void loadPreferences(appStorage).finally(() => setArePreferencesReady(true));
    void restoreSession();
  }, []);

  return arePreferencesReady && isSessionKnown;
}
