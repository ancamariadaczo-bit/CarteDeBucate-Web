import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import betterTailwind from 'eslint-plugin-better-tailwindcss';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const outsideUi =
  'Use our building blocks from src/ui, not react-aria-components directly. A missing block is its own work item.';

const browserFree =
  'packages/core must also run outside a browser: the phone app imports it. Pass what you need in from the app.';

/**
 * Comment style, from web.md rule 13. A comment that stays is a doc comment,
 * so editors show it on hover. A line comment is allowed only for a temporary
 * note that names the work item which removes it, and for the directives that
 * tools read and that work only in their own form.
 */
const toolDirective =
  /^(\/\s*<reference\b|\s*eslint[- ]|\s*@ts-|\s*@vitest-environment\b|\s*prettier-ignore\b|\s*global\s)/;
const workItem = /\bCDB-\d+\b/;

const commentStyle = {
  meta: {
    type: 'suggestion',
    messages: {
      lineComment:
        'Write a comment that stays as /** ... */. A // comment is only for a temporary note that names its work item (CDB-n).',
      blockComment: 'Write a comment as /** ... */, with two stars.',
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (toolDirective.test(comment.value)) continue;
          if (comment.type === 'Line' && !workItem.test(comment.value)) {
            context.report({ loc: comment.loc, messageId: 'lineComment' });
          }
          if (comment.type === 'Block' && !comment.value.startsWith('*')) {
            context.report({ loc: comment.loc, messageId: 'blockComment' });
          }
        }
      },
    };
  },
};

export default defineConfig([
  globalIgnores([
    '**/dist/',
    '**/storybook-static/',
    '**/coverage/',
    '.certs/',
    '.drafts/',
    /** Copies of the files in CarteDeBucate; they change there first. */
    '.agents/',
    /** Agent worktrees: other checkouts of this repository. */
    '.claude/',
    /** Broken on purpose; lint/rules.test.ts lints them. */
    '**/__lint-fixture*/',
  ]),

  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  /** Linted without type information: the type checker still checks them through tsc. */
  {
    files: [
      '**/*.js',
      'apps/web/vite.config.ts',
      'apps/web/.storybook/**',
      '**/__lint-fixture*/**',
    ],
    extends: [tseslint.configs.disableTypeChecked],
  },
  { files: ['**/*.js'], languageOptions: { globals: globals.node } },
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
  },

  /** Browser-free core. */
  {
    files: ['packages/core/**/*.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        ...[
          'window',
          'document',
          'localStorage',
          'sessionStorage',
          'navigator',
        ].map((name) => ({
          name,
          message: browserFree,
        })),
      ],
      'no-restricted-imports': [
        'error',
        {
          paths: [{ name: 'react-dom', message: browserFree }],
          patterns: [{ group: ['react-dom/*'], message: browserFree }],
        },
      ],
    },
  },

  /** Doors: another feature, and the building blocks, are reached only through their index.ts. */
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'boundaries/elements': [
        { type: 'feature', pattern: 'apps/web/src/features/*' },
        { type: 'ui', pattern: 'apps/web/src/ui' },
      ],
      'import/resolver': { node: { extensions: ['.ts', '.tsx'] } },
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'allow',
          policies: [
            {
              disallow: { to: { element: { type: 'feature' } } },
              message:
                'Import another feature only through its door, index.ts.',
            },
            {
              allow: {
                to: {
                  element: { type: 'feature', fileInternalPath: 'index.ts' },
                },
              },
            },
            {
              disallow: { to: { element: { type: 'ui' } } },
              message:
                'Import the building blocks only through their door, src/ui/index.ts.',
            },
            {
              allow: {
                to: { element: { type: 'ui', fileInternalPath: 'index.ts' } },
              },
            },
          ],
        },
      ],
    },
  },

  /** Screens build from our blocks, so React Aria is imported only inside src/ui. */
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    ignores: ['apps/web/src/ui/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [{ name: 'react-aria-components', message: outsideUi }],
          patterns: [
            { group: ['react-aria-components/*'], message: outsideUi },
          ],
        },
      ],
    },
  },

  /** Only classes our theme defines: no Tailwind defaults, typos or bracket values. */
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    plugins: { 'better-tailwindcss': betterTailwind },
    settings: {
      'better-tailwindcss': {
        entryPoint: `${import.meta.dirname}/apps/web/src/styles.css`,
        /** By default the plugin skips class lists kept in objects and in most variables. */
        selectors: {
          extends: [
            {
              kind: 'variable',
              name: '^(?:.*Classes|classes)$',
              match: [{ type: 'strings' }, { type: 'objectValues' }],
            },
          ],
        },
      },
    },
    rules: {
      'better-tailwindcss/no-unknown-classes': 'error',
      'better-tailwindcss/no-restricted-classes': [
        'error',
        {
          restrict: [
            {
              pattern: '\\[',
              message:
                'Bracket values are not tokens. Use a class from packages/tokens/reference.md, or ask a person for a new token.',
            },
            {
              /** Tailwind accepts any number as a duration or delay, even behind a prefix. */
              pattern: '(^|:)!?(duration|delay)-\\d',
              message:
                'Bare durations and delays are not tokens. Use duration-fast, duration-base or duration-slow, and stagger-* for loops.',
            },
          ],
        },
      ],
    },
  },

  /** Comments that stay are doc comments (web.md rule 13). */
  {
    files: ['**/*.{js,ts,tsx}'],
    ignores: ['**/__lint-fixture*/**'],
    plugins: { local: { rules: { 'comment-style': commentStyle } } },
    rules: { 'local/comment-style': 'error' },
  },

  prettier,
]);
