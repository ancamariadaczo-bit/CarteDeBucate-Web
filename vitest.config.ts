import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

/**
 * Every story runs as a test in Chromium, with the accessibility check.
 * CI sets SKIP_STORY_TESTS when no interface file changed, to save installing the browser.
 */
const storyTests = {
  extends: true,
  /** Tailwind is loaded here too, so the stories are tested with the same look they have in the app. */
  plugins: [
    tailwindcss(),
    storybookTest({ configDir: `${import.meta.dirname}/apps/web/.storybook` }),
  ],
  test: {
    name: 'storybook',
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' as const }],
    },
  },
};

export default defineConfig({
  test: {
    /** Add a package here when it gets its first test. */
    projects: [
      'apps/web',
      'packages/core',
      'packages/tokens',
      'lint',
      ...(process.env.SKIP_STORY_TESTS === 'true' ? [] : [storyTests]),
    ],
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
