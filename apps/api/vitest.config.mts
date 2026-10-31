import { defineConfig, mergeConfig } from 'vitest/config';

import { nestConfig } from '@repo/vitest-config';

// Coverage floor = today's numbers. Raise it when tests grow; never lower it.
// New code is held to 80% by diff-cover in CI.
export default mergeConfig(
  nestConfig,
  defineConfig({
    test: { coverage: { thresholds: { statements: 31, branches: 43, functions: 21, lines: 32 } } },
  }),
);
