import { Logger } from '@nestjs/common';
import { type OnGatewayConnection, SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';
import { parseCookie } from 'cookie';
import type { Socket } from 'socket.io';

import { type ClientToServerEvents, type ServerToClientEvents, socketRooms } from '@repo/contracts';

import { ACCESS_COOKIE, AuthGuard } from '@/common/auth';
import { MS_PER_SECOND } from '@/common/time';

type AppSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

/**
 * Authenticates sockets with the access token (handshake `auth.token` on mobile, the httpOnly
 * cookie on web) and joins them to their user room.
 *
 * CORS is applied by `RedisIoAdapter` from `AppConfig.allowedOrigins`, the same list HTTP uses.
 *
 * A socket is closed when its access token expires, so a revoked session stops receiving events
 * within one access-token lifetime; the client refreshes and reconnects.
 */
@WebSocketGateway()
export class RealtimeGateway implements OnGatewayConnection {
  private readonly logger = new Logger(RealtimeGateway.name);

  constructor(private readonly auth: AuthGuard) {}

  async handleConnection(socket: AppSocket): Promise<void> {
    try {
      const token =
        (socket.handshake.auth as { token?: string }).token ??
        parseCookie(socket.handshake.headers.cookie ?? '')[ACCESS_COOKIE];
      if (!token) throw new Error('missing token');
      const { sub, exp } = await this.auth.verifyPayload(token);
      socket.data.userId = sub;
      await socket.join(socketRooms.user(sub));
      const expiry = setTimeout(() => socket.disconnect(true), exp * MS_PER_SECOND - Date.now());
      socket.once('disconnect', () => clearTimeout(expiry));
    } catch {
      this.logger.debug(`Rejected socket ${socket.id}`);
      socket.disconnect(true);
    }
  }

  @SubscribeMessage('ping')
  ping(): { pong: true; at: string } {
    return { pong: true, at: new Date().toISOString() };
  }
}
