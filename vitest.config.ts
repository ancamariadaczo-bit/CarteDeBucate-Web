import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Add a package here when it gets its first test.
    projects: ['apps/web', 'packages/core', 'packages/tokens', 'lint'],
    coverage: {
      provider: 'v8',
      include: [
        'apps/web/src/**/*.{ts,tsx}',
        'packages/*/src/**/*.ts',
        'packages/*/scripts/**/*.ts',
      ],
      exclude: [
        '**/*.stories.tsx',
        '**/*.test.{ts,tsx}',
        '**/*.d.ts',
        '**/__lint-fixture*/**',
        'apps/web/src/main.tsx',
        'packages/*/src/index.ts',
      ],
      reporter: ['text', 'html'],
      thresholds: { lines: 90 },
    },
  },
});
