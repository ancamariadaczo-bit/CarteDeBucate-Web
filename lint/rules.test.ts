import { ESLint } from 'eslint';
import { fileURLToPath } from 'node:url';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

/**
 * The fixtures sit at real paths, so the real eslint.config.js applies to them.
 * The main lint run ignores them; ignore: false lints them here.
 */
const cwd = fileURLToPath(new URL('..', import.meta.url));
const eslint = new ESLint({ cwd, ignore: false });

/** Code with no file on disk: the type-aware rules need a real file, so they are off here. */
const inlineEslint = new ESLint({
  cwd,
  overrideConfig: tseslint.configs.disableTypeChecked,
});

/** The first run loads typescript-eslint, which can pass the 5-second default on a cold runner. */
const timeout = 30_000;

async function inlineRuleIds(
  code: string,
  filePath: string,
): Promise<(string | null)[]> {
  const [result] = await inlineEslint.lintText(code, { filePath });
  if (!result) throw new Error(`ESLint returned no result for ${filePath}.`);
  return result.messages.map((message) => message.ruleId).sort();
}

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

describe('building blocks door', () => {
  const screenFile = 'apps/web/src/features/recipes/RecipeList.tsx';
  const insideImport =
    "export { inside } from '../../ui/__lint-fixture__/inside';";

  it(
    'rejects an import of src/ui past its door',
    async () => {
      expect(await inlineRuleIds(insideImport, screenFile)).toEqual([
        'boundaries/dependencies',
      ]);
    },
    timeout,
  );

  it(
    'allows an import of src/ui through its door',
    async () => {
      expect(
        await inlineRuleIds(
          "export { I18nProvider } from '../../ui';",
          screenFile,
        ),
      ).toEqual([]);
    },
    timeout,
  );

  it(
    "lets the blocks' own files import each other",
    async () => {
      expect(
        await inlineRuleIds(
          "export { inside } from './__lint-fixture__/inside';",
          'apps/web/src/ui/Button.tsx',
        ),
      ).toEqual([]);
    },
    timeout,
  );
});

describe('react-aria-components only inside src/ui', () => {
  const restricted = 'no-restricted-imports';

  it.each([
    "export { Button } from 'react-aria-components';",
    "export { Button } from 'react-aria-components/Button';",
  ])(
    'rejects %s in a screen',
    async (code) => {
      expect(
        await inlineRuleIds(code, 'apps/web/src/features/recipes/Recipe.tsx'),
      ).toEqual([restricted]);
    },
    timeout,
  );

  it(
    'rejects it in the Storybook setup',
    async () => {
      expect(
        await inlineRuleIds(
          "export { I18nProvider } from 'react-aria-components';",
          'apps/web/.storybook/preview.tsx',
        ),
      ).toEqual([restricted]);
    },
    timeout,
  );

  it(
    'allows it inside src/ui',
    async () => {
      expect(
        await inlineRuleIds(
          "export { Button } from 'react-aria-components';",
          'apps/web/src/ui/Button/Button.tsx',
        ),
      ).toEqual([]);
    },
    timeout,
  );
});

describe('classes the theme defines', () => {
  const appFile = 'apps/web/src/Example.tsx';
  const unknown = 'better-tailwindcss/no-unknown-classes';
  const restricted = 'better-tailwindcss/no-restricted-classes';
  const inClassName = (classes: string) =>
    `export const example = <p className="${classes}" />;`;

  it.each([
    ['p-[13px]', restricted],
    ['bg-[#123456]', restricted],
    ['@min-[400px]:px-4', restricted],
    ['bg-gray-500', unknown],
    ['rounded-lg', unknown],
    ['shadow-md', unknown],
    ['hovered:bg-ink', unknown],
    ['md:px-4', unknown],
    ['bg-inc', unknown],
    ['duration-120', restricted],
    ['delay-120', restricted],
    ['hover:duration-120', restricted],
    ['motion-reduce:delay-75', restricted],
    ['duration-[120ms]', restricted],
    ['ease-in-out', unknown],
    ['animate-spin', unknown],
    ['animate-pulse', unknown],
  ])(
    'rejects %s in className',
    async (classes, rule) => {
      expect(await inlineRuleIds(inClassName(classes), appFile)).toEqual([
        rule,
      ]);
    },
    timeout,
  );

  it.each([
    'bg-ink hover:bg-ink-hover pressed:bg-ink-pressed',
    'px-3.5',
    'desk:px-14',
    'rounded-full',
    'focus-visible:outline-2',
    'transition-colors',
    'transition-opacity duration-base ease-enter',
    'animate-turn',
    'animate-breathe stagger-2',
    'ease-linear',
    'entering:opacity-0 motion-safe:entering:translate-y-2',
    'exiting:duration-fast exiting:ease-leave',
    'stagger-0',
    'invalid:border-red focus-within:border-ink',
    'group-selected:bg-ink group-disabled:bg-off group-focus-visible:outline-2',
    'placeholder:text-off-text pending:bg-ink drop-target:bg-tint',
  ])(
    'allows %s in className',
    async (classes) => {
      expect(await inlineRuleIds(inClassName(classes), appFile)).toEqual([]);
    },
    timeout,
  );

  it.each([
    "export const buttonClasses = { main: 'bg-gray-500' };",
    "export const linkClasses = 'text-blue-500';",
    "export const classes = { main: 'bg-gray-500' };",
  ])(
    'rejects an unknown class in %s',
    async (code) => {
      expect(await inlineRuleIds(code, appFile)).toEqual([unknown]);
    },
    timeout,
  );

  it.each([
    "export const buttonClasses = { main: 'bg-ink text-paper' };",
    "export const subclasses = 'bg-gray-500';",
  ])(
    'allows %s',
    async (code) => {
      expect(await inlineRuleIds(code, appFile)).toEqual([]);
    },
    timeout,
  );
});

describe('comment style', () => {
  const file = 'apps/web/src/features/recipes/Recipe.ts';
  const style = 'local/comment-style';

  it.each([
    '/** A comment that stays. */\nexport const a = 1;',
    '// CDB-57 deletes this example.\nexport const a = 1;',
    '/// <reference types="vite/client" />\nexport const a = 1;',
    '// eslint-disable-next-line no-console\nconsole.log(1);',
    '/* eslint-disable no-console */\nconsole.log(1);',
    '// @ts-expect-error the value is wrong on purpose\nexport const a: number = "1";',
  ])(
    'allows %s',
    async (code) => {
      expect(await inlineRuleIds(code, file)).not.toContain(style);
    },
    timeout,
  );

  it.each([
    '// A comment that stays.\nexport const a = 1;',
    '/* A comment with one star. */\nexport const a = 1;',
  ])(
    'rejects %s',
    async (code) => {
      expect(await inlineRuleIds(code, file)).toContain(style);
    },
    timeout,
  );
});
