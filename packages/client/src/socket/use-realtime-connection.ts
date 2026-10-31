import { useEffect } from 'react';

import { useIsAuthenticated } from '../session/auth-store';
import { getSocket } from './socket';

/** Keeps the socket connected while signed in. Mount once. */
export function useRealtimeConnection(): void {
  const signedIn = useIsAuthenticated();

  useEffect(() => {
    if (!signedIn) return;
    const s = getSocket();
    s.connect();
    return () => {
      s.disconnect();
    };
  }, [signedIn]);
}
