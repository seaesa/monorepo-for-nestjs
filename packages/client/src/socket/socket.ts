import { io, type Socket } from 'socket.io-client';

import { type ClientToServerEvents, contract, type ServerToClientEvents } from '@repo/contracts';

import { getClientConfig, request } from '../http/client';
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

/**
 * The server closes a socket when its access token expires or its session is revoked, and
 * socket.io does not reconnect on its own then. An authenticated request refreshes the token
 * (or ends the session, which unmounts the connection), then we reconnect.
 */
export async function reconnectAfterServerClose(
  s: Pick<AppSocket, 'connect'>,
  reason: Socket.DisconnectReason,
): Promise<void> {
  if (reason !== 'io server disconnect') return;
  try {
    await request(contract.auth.me);
  } catch {
    return;
  }
  s.connect();
}
