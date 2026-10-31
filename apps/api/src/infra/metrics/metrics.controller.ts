import { timingSafeEqual } from 'node:crypto';

import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

import { ErrorCode } from '@repo/contracts';

import { Public } from '@/common/auth/public.decorator';
import { AppException } from '@/common/exceptions';
import { AppConfig } from '@/config/app-config.service';

import { MetricsService } from './metrics.service';

/**
 * Prometheus scrape endpoint. Deliberately outside the contract: its payload is text, not
 * JSON, and it must stay reachable without a token.
 */
@Controller('metrics')
export class MetricsController {
  constructor(
    private readonly metrics: MetricsService,
    private readonly config: AppConfig,
  ) {}

  @Public()
  @Get()
  async scrape(@Req() request: Request, @Res() response: Response): Promise<void> {
    if (!this.config.get('METRICS_ENABLED')) throw new AppException(ErrorCode.NOT_FOUND);
    const token = this.config.get('METRICS_TOKEN');
    if (token && !sameSecret(request.headers.authorization ?? '', `Bearer ${token}`)) {
      throw new AppException(ErrorCode.UNAUTHORIZED);
    }
    const body = await this.metrics.metrics();
    response.setHeader('Content-Type', this.metrics.contentType).send(body);
  }
}

function sameSecret(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
