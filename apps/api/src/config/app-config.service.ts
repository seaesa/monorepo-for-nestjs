import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { Env } from './env';

/** Typed, validated access to env. Inject this instead of `ConfigService`. */
@Injectable()
export class AppConfig {
  constructor(private readonly config: ConfigService<Env, true>) {}

  get<K extends keyof Env>(key: K): Env[K] {
    return this.config.get(key, { infer: true });
  }

  /** Browser origins allowed by HTTP CORS, the CSRF check and socket.io alike. */
  get allowedOrigins(): string[] {
    return [...this.get('CORS_ORIGINS'), new URL(this.get('WEB_APP_URL')).origin];
  }

  get isProduction(): boolean {
    return this.get('NODE_ENV') === 'production';
  }
}
