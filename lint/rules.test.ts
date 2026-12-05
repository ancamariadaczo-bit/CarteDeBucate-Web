import { ESLint } from 'eslint';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// The fixtures sit at real paths, so the real eslint.config.js applies to them.
// The main lint run ignores them; ignore: false lints them here.
const eslint = new ESLint({
  cwd: fileURLToPath(new URL('..', import.meta.url)),
  ignore: false,
});

// The first run loads typescript-eslint, which can pass the 5-second default on a cold runner.
const timeout = 30_000;

async function ruleIds(fixture: string): Promise<(string | null)[]> {
  const [result] = await eslint.lintFiles([fixture]);
  if (!result) throw new Error(`ESLint returned no result for ${fixture}.`);
  return result.messages.map((message) => message.ruleId).sort();
}

describe('browser-free core', () => {
  it(
    'rejects browser globals and react-dom in packages/core',
    async () => {
      expect(
        await ruleIds('packages/core/src/__lint-fixtures__/browser-globals.ts'),
      ).toEqual([
        'no-restricted-globals',
        'no-restricted-globals',
        'no-restricted-globals',
        'no-restricted-globals',
        'no-restricted-globals',
        'no-restricted-imports',
        'no-restricted-imports',
      ]);
    },
    timeout,
  );
});

describe('feature doors', () => {
  it(
    "lets a feature's own files import each other",
    async () => {
      expect(
        await ruleIds('apps/web/src/features/__lint-fixture-target__/index.ts'),
      ).toEqual([]);
    },
    timeout,
  );

  it(
    'rejects an import of another feature past its door',
    async () => {
      expect(
        await ruleIds(
          'apps/web/src/features/__lint-fixture-caller__/reaches-inside.ts',
        ),
      ).toEqual(['boundaries/dependencies']);
    },
    timeout,
  );

  it(
    'allows an import of another feature through its door',
    async () => {
      expect(
        await ruleIds(
          'apps/web/src/features/__lint-fixture-caller__/uses-door.ts',
        ),
      ).toEqual([]);
    },
    timeout,
  );
});
