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

// Each problem as the class it points at, so a test names the classes that fail.
async function classProblems(fixture: string): Promise<string[]> {
  const [result] = await eslint.lintFiles([fixture]);
  if (!result) throw new Error(`ESLint returned no result for ${fixture}.`);
  const lines = (result.source ?? '').split('\n');
  return result.messages.map(({ line, column, endColumn, ruleId }) => {
    const end = endColumn === undefined ? undefined : endColumn - 1;
    const className = lines[line - 1]?.slice(column - 1, end);
    return `${className ?? ''} ${ruleId ?? ''}`;
  });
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

describe('classes the theme defines', () => {
  it(
    'rejects bracket values, Tailwind defaults, unknown prefixes and typos, also in *Classes variables',
    async () => {
      expect(
        await classProblems(
          'apps/web/src/__lint-fixtures__/unknown-classes.tsx',
        ),
      ).toEqual([
        'p-[13px] better-tailwindcss/no-restricted-classes',
        'bg-[#123456] better-tailwindcss/no-restricted-classes',
        '@min-[400px]:px-4 better-tailwindcss/no-restricted-classes',
        'bg-gray-500 better-tailwindcss/no-unknown-classes',
        'rounded-lg better-tailwindcss/no-unknown-classes',
        'shadow-md better-tailwindcss/no-unknown-classes',
        'hovered:bg-ink better-tailwindcss/no-unknown-classes',
        'md:px-4 better-tailwindcss/no-unknown-classes',
        'bg-inc better-tailwindcss/no-unknown-classes',
        'bg-gray-500 better-tailwindcss/no-unknown-classes',
        'text-blue-500 better-tailwindcss/no-unknown-classes',
        'bg-gray-500 better-tailwindcss/no-unknown-classes',
      ]);
    },
    timeout,
  );

  it(
    'allows token classes with the control-state and desk prefixes, and ignores other variables',
    async () => {
      expect(
        await classProblems('apps/web/src/__lint-fixtures__/known-classes.tsx'),
      ).toEqual([]);
    },
    timeout,
  );
});
