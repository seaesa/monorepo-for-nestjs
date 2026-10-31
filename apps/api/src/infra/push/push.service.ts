import { TransactionHost } from '@nestjs-cls/transactional';
import { Injectable, Logger } from '@nestjs/common';
import { Expo, type ExpoPushMessage } from 'expo-server-sdk';

import { AppConfig } from '@/config/app-config.service';

import type { PrismaTx } from '../prisma/transaction';

export interface PushMessage {
  title: string;
  body: string;
  /** Read by the app when the user taps the notification, e.g. `{ url: appLinks.mobile.task(id) }`. */
  data?: Record<string, unknown>;
}

/** Sends Expo push notifications to every device a user is signed in on. */
@Injectable()
export class PushService {
  private readonly logger = new Logger(PushService.name);
  private readonly expo: Expo;

  constructor(
    private readonly db: TransactionHost<PrismaTx>,
    config: AppConfig,
  ) {
    this.expo = new Expo({ accessToken: config.get('EXPO_ACCESS_TOKEN') });
  }

  async toUser(userId: string, message: PushMessage): Promise<void> {
    const devices = await this.db.tx.device.findMany({
      where: { userId },
      select: { token: true },
    });
    const tokens = devices
      .map((device) => device.token)
      .filter((token) => Expo.isExpoPushToken(token));
    if (tokens.length === 0) return;

    const { title, body, data } = message;
    const messages: ExpoPushMessage[] = tokens.map((to) => ({
      to,
      sound: 'default',
      title,
      body,
      data,
    }));
    const chunks = this.expo.chunkPushNotifications(messages);
    const settled = await Promise.allSettled(
      chunks.map((chunk) => this.expo.sendPushNotificationsAsync(chunk)),
    );
    // Retrying the job resends every chunk, so only a total failure is worth a retry; a partial
    // one would duplicate the notification on the devices that already got it.
    if (settled.every((result) => result.status === 'rejected')) throw settled[0]?.reason;
    const results = settled.map((result, index) => {
      if (result.status === 'fulfilled') return result.value;
      this.logger.warn(`Push chunk ${index} to ${userId} failed: ${String(result.reason)}`);
      return [];
    });
    const stale = this.staleTokens(userId, chunks, results);
    // The app was uninstalled or the token rotated: stop sending to it.
    if (stale.length > 0) await this.db.tx.device.deleteMany({ where: { token: { in: stale } } });
  }

  private staleTokens(
    userId: string,
    chunks: ExpoPushMessage[][],
    results: Awaited<ReturnType<Expo['sendPushNotificationsAsync']>>[],
  ): string[] {
    const stale: string[] = [];
    for (const [chunkIndex, tickets] of results.entries()) {
      const chunk = chunks[chunkIndex] ?? [];
      for (const [index, ticket] of tickets.entries()) {
        if (ticket.status !== 'error') continue;
        if (ticket.details?.error === 'DeviceNotRegistered') stale.push(String(chunk[index]?.to));
        else this.logger.warn(`Push to ${userId} failed: ${ticket.message}`);
      }
    }
    return stale;
  }
}
