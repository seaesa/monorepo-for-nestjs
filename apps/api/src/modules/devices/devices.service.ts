import { TransactionHost } from '@nestjs-cls/transactional';
import { Injectable } from '@nestjs/common';

import type { RegisterDeviceInput } from '@repo/contracts';

import type { PrismaTx } from '@/infra/prisma/transaction';
import { RealtimeService } from '@/infra/realtime/realtime.service';

@Injectable()
export class DevicesService {
  constructor(
    private readonly db: TransactionHost<PrismaTx>,
    private readonly realtime: RealtimeService,
  ) {}

  /** A token belongs to whoever registered it last (shared phone, account switch). */
  async register(userId: string, { token, platform }: RegisterDeviceInput): Promise<void> {
    await this.db.tx.device.upsert({
      where: { token },
      create: { userId, token, platform },
      update: { userId, platform },
    });
  }

  async unregister(userId: string, token: string): Promise<void> {
    await this.db.tx.device.deleteMany({ where: { userId, token } });
  }

  /** Stops pushes and live updates to every device; phones still signed in register again on launch. */
  async signOutAll(userId: string): Promise<void> {
    await this.db.tx.device.deleteMany({ where: { userId } });
    this.realtime.disconnectUser(userId);
  }
}
