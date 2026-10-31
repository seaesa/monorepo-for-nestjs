import { io, type Socket } from 'socket.io-client';

import type { ClientToServerEvents, ServerToClientEvents } from '@repo/contracts';

import { getClientConfig } from '../http/client';
import { tokenStorage } from '../session/token-storage';

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: AppSocket | undefined;

export function getSocket(): AppSocket {
  const { apiUrl, auth } = getClientConfig();
  // Web sends the httpOnly access cookie with the handshake; mobile sends the bearer token.
  socket ??= io(apiUrl, {
    autoConnect: false,
    transports: ['websocket'],
    withCredentials: auth.mode === 'cookie',
    auth: (cb) => cb({ token: tokenStorage.get()?.accessToken }),
  });
  return socket;
}
