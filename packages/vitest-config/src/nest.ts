import swc from 'unplugin-swc';
import { defineConfig, mergeConfig } from 'vitest/config';

import { baseConfig } from './base.js';

export const nestConfig = mergeConfig(
  baseConfig,
  defineConfig({
    // esbuild drops decorator metadata, which Nest DI reads; swc keeps it. The parser follows
    // each file's extension, so the email templates (`.tsx`) get JSX and `.ts` files do not.
    plugins: [
      swc.vite({
        // The app's .swcrc compiles to CommonJS for Node; vitest needs ES modules.
        swcrc: false,
        module: { type: 'es6' },
        jsc: {
          transform: {
            legacyDecorator: true,
            decoratorMetadata: true,
            react: { runtime: 'automatic' },
          },
        },
      }),
    ],
    test: {
      include: ['src/**/*.spec.ts'],
      coverage: {
        include: ['src/**/*.{ts,tsx}'],
        // Wiring files (modules, bootstraps) and generated code are not unit-tested.
        exclude: [
          '**/*.spec.ts',
          '**/*.module.ts',
          '**/*.d.ts',
          'src/generated/**',
          'src/{main,worker,instrument}.ts',
        ],
      },
    },
  }),
);
