import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';

import { env } from './env';

/** No-op without a DSN. The variant (development/preview/production) is the Sentry environment. */
export function initSentry(): void {
  if (!env.EXPO_PUBLIC_SENTRY_DSN) return;
  Sentry.init({
    dsn: env.EXPO_PUBLIC_SENTRY_DSN,
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- `extra` is untyped; app.config.ts sets it
    environment: Constants.expoConfig?.extra?.variant as string | undefined,
    tracesSampleRate: env.EXPO_PUBLIC_SENTRY_TRACES_SAMPLE_RATE,
  });
}
