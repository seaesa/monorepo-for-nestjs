import { defineConfig } from 'vitest/config';

import { nestConfig } from '@repo/vitest-config';

// End-to-end suite: the real app against Postgres and Redis, one file at a time.
// Spread instead of mergeConfig: mergeConfig appends arrays, which would keep the unit `include`.
export default defineConfig({
  ...nestConfig,
  test: {
    ...nestConfig.test,
    include: ['test/**/*.e2e-spec.ts'],
    setupFiles: ['test/setup-env.ts'],
    fileParallelism: false,
    // The suite is one scenario: later tests reuse the account the first ones register.
    sequence: { shuffle: false },
    coverage: { enabled: false },
  },
});
