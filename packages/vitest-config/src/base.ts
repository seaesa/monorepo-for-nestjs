import { defineConfig } from 'vitest/config';

export const baseConfig = defineConfig({
  test: {
    // Tests must not depend on each other's order (same as pytest-randomly in the Python repo).
    sequence: { shuffle: true },
    environment: 'node',
    coverage: {
      enabled: true,
      provider: 'v8',
      reporter: ['text-summary', 'lcov', 'cobertura'],
      reportsDirectory: 'coverage',
    },
  },
});
