import type { JwtService } from '@nestjs/jwt';
import type Redis from 'ioredis';
import { describe, expect, it, vi } from 'vitest';

import type { AppConfig } from '@/config/app-config.service';

import type { DevicesService } from '../devices/devices.service';

import { TokenService } from './token.service';

describe('TokenService.revokeAll', () => {
  it('deletes every refresh token and signs every device out of push and realtime', async () => {
    const exec = vi.fn().mockResolvedValue([]);
    const del = vi.fn(() => ({ exec }));
    const redis = { hkeys: vi.fn().mockResolvedValue(['a', 'b']), multi: () => ({ del }) };
    const devices = { signOutAll: vi.fn() };
    const service = new TokenService(
      {} as JwtService,
      {} as AppConfig,
      redis as unknown as Redis,
      devices as unknown as DevicesService,
    );

    await service.revokeAll('user-1');

    expect(del).toHaveBeenCalledWith(
      'auth:refresh:user-1:a',
      'auth:refresh:user-1:b',
      expect.stringContaining('user-1'),
    );
    expect(devices.signOutAll).toHaveBeenCalledWith('user-1');
  });
});
