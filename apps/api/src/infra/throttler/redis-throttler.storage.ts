import { Injectable, Logger } from '@nestjs/common';
import type { ThrottlerStorage } from '@nestjs/throttler';
import Redis from 'ioredis';

import { MS_PER_SECOND } from '@/common/time';

import { InjectRedis } from '../redis/redis.module';

type ThrottlerStorageRecord = Awaited<ReturnType<ThrottlerStorage['increment']>>;

/** Rate-limit counters in Redis so limits hold across API instances. */
@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
  private readonly logger = new Logger(RedisThrottlerStorage.name);
  private warned = false;

  constructor(@InjectRedis() private readonly redis: Redis) {}

  // oxlint-disable-next-line max-params -- signature imposed by ThrottlerStorage
  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    try {
      return await this.incrementInRedis(key, ttl, limit, blockDuration, throttlerName);
    } catch (error) {
      // Fail open. Rate limiting is a safety net, not a dependency: when Redis is
      // down the API must keep serving (the guard runs on *every* request, so a
      // throwing storage would take the whole service down with Redis).
      if (!this.warned) {
        this.warned = true;
        this.logger.warn({ err: error }, 'Rate limiter unavailable; allowing requests');
      }
      return { totalHits: 1, timeToExpire: 0, isBlocked: false, timeToBlockExpire: 0 };
    }
  }

  // oxlint-disable-next-line max-params -- mirrors ThrottlerStorage.increment
  private async incrementInRedis(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    const hitKey = `throttle:${throttlerName}:${key}`;
    const blockKey = `${hitKey}:blocked`;

    const blockedFor = await this.redis.pttl(blockKey);
    if (blockedFor > 0) {
      return {
        totalHits: limit + 1,
        timeToExpire: 0,
        isBlocked: true,
        timeToBlockExpire: Math.ceil(blockedFor / MS_PER_SECOND),
      };
    }

    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the MULTI reply shape is fixed by the commands queued above
    const [, [, totalHits], [, pttl]] = (await this.redis
      .multi()
      // Starts the window with its expiry in the same transaction, so no key outlives its TTL.
      .set(hitKey, 0, 'PX', ttl, 'NX')
      .incr(hitKey)
      .pttl(hitKey)
      .exec()) as [unknown, [null, number], [null, number]];
    const timeToExpire = Math.ceil(Math.max(pttl, 0) / MS_PER_SECOND);

    if (totalHits > limit) {
      await this.redis.set(blockKey, '1', 'PX', blockDuration);
      return {
        totalHits,
        timeToExpire,
        isBlocked: true,
        timeToBlockExpire: Math.ceil(blockDuration / MS_PER_SECOND),
      };
    }
    return { totalHits, timeToExpire, isBlocked: false, timeToBlockExpire: 0 };
  }
}
