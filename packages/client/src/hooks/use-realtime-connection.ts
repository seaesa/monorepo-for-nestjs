import { useEffect } from 'react';
import type { Socket } from 'socket.io-client';

import { getSocket, reconnectAfterServerClose } from '../socket/socket';
import { useIsAuthenticated } from '../stores/auth-store';

/** Keeps the socket connected while signed in. Mount once. */
export function useRealtimeConnection(): void {
  const signedIn = useIsAuthenticated();

  useEffect(() => {
    if (!signedIn) return;
    const s = getSocket();
    const onDisconnect = (reason: Socket.DisconnectReason) =>
      void reconnectAfterServerClose(s, reason);
    s.on('disconnect', onDisconnect);
    s.connect();
    return () => {
      s.off('disconnect', onDisconnect);
      s.disconnect();
    };
  }, [signedIn]);
}
