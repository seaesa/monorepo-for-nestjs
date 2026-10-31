import { useEffect, useState } from 'react';

import { loadPreferences, restoreSession, useAuthStore } from '@repo/client';

import { appStorage } from '@/lib/storage';

/** True once saved preferences and the stored session have been read. Keep the splash until then. */
export function useAppReady(): boolean {
  const [preferencesReady, setPreferencesReady] = useState(false);
  const sessionKnown = useAuthStore((s) => s.status !== 'unknown');

  useEffect(() => {
    void loadPreferences(appStorage).finally(() => setPreferencesReady(true));
    void restoreSession();
  }, []);

  return preferencesReady && sessionKnown;
}
