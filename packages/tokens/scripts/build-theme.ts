// Turns src/tokens.json into theme.css (Tailwind's @theme) and reference.md
// (the class reference for agents). Both are committed.
//   node scripts/build-theme.ts          writes them
//   node scripts/build-theme.ts --check  fails when the committed ones are stale
import { readFileSync, writeFileSync } from 'node:fs';
import { banned, builtIns, prefixes, uses } from '../src/guide.ts';

export interface TextStyle {
  size: number;
  lineHeight: number;
  weight: number;
  letterSpacing: number;
}

export interface TokenFile {
  color: Record<string, string>;
  font: { family: string[]; weight: Record<string, number> };
  text: Record<string, TextStyle>;
  space: { unit: number };
  size: Record<string, number>;
  radius: Record<string, number>;
  breakpoint: Record<string, number>;
  container: Record<string, number>;
}

const groups = [
  'color',
  'font',
  'text',
  'space',
  'size',
  'radius',
  'breakpoint',
  'container',
] as const;
const textKeys = ['size', 'lineHeight', 'weight', 'letterSpacing'] as const;
const namePattern = /^[a-z][a-z0-9-]*$/;
const hexPattern = /^#[0-9A-F]{6}$/;

function fail(key: string, problem: string): never {
  throw new Error(`tokens.json: ${key} ${problem}`);
}

function object(value: unknown, key: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    fail(key, 'must be an object');
  }
  return value as Record<string, unknown>;
}

function record(value: unknown, key: string): Record<string, unknown> {
  const entries = object(value, key);
  for (const name of Object.keys(entries)) {
    if (!namePattern.test(name)) {
      fail(`${key}.${name}`, 'must be lowercase letters, digits and dashes');
    }
  }
  return entries;
}

function number(value: unknown, key: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    fail(key, 'must be a number');
  }
  return value;
}

function positive(value: unknown, key: string): number {
  const n = number(value, key);
  if (n <= 0) fail(key, 'must be above 0');
  return n;
}

function numbers(value: unknown, key: string): Record<string, number> {
  const entries = record(value, key);
  return Object.fromEntries(
    Object.entries(entries).map(([name, n]) => [
      name,
      positive(n, `${key}.${name}`),
    ]),
  );
}

function onlyKeys(
  value: Record<string, unknown>,
  allowed: readonly string[],
  key: string,
): void {
  for (const name of Object.keys(value)) {
    if (!allowed.includes(name)) fail(`${key}.${name}`, 'is not a known key');
  }
  for (const name of allowed) {
    if (!(name in value)) fail(`${key}.${name}`, 'is missing');
  }
}

/** Checks the shape of tokens.json and names the first key that is wrong. */
export function parseTokens(raw: unknown): TokenFile {
  const root = object(raw, 'the file');
  for (const name of Object.keys(root)) {
    if (!(groups as readonly string[]).includes(name)) {
      fail(name, 'is not a known group');
    }
  }
  const required = groups.filter((group) => group !== 'container');
  for (const name of required) {
    if (!(name in root)) fail(name, 'is missing');
  }

  const color = Object.fromEntries(
    Object.entries(record(root.color, 'color')).map(([name, hex]) => {
      if (typeof hex !== 'string' || !hexPattern.test(hex)) {
        fail(`color.${name}`, 'must be a hex colour such as #1A2B3C');
      }
      return [name, hex];
    }),
  );

  const font = object(root.font, 'font');
  onlyKeys(font, ['family', 'weight'], 'font');
  const family = font.family;
  if (
    !Array.isArray(family) ||
    family.length === 0 ||
    !family.every((name) => typeof name === 'string' && name !== '')
  ) {
    fail('font.family', 'must be a list of font names');
  }
  const weight = numbers(font.weight, 'font.weight');
  const weights = Object.values(weight);

  const text = Object.fromEntries(
    Object.entries(record(root.text, 'text')).map(([name, value]) => {
      const key = `text.${name}`;
      const style = object(value, key);
      onlyKeys(style, textKeys, key);
      const parsed: TextStyle = {
        size: positive(style.size, `${key}.size`),
        lineHeight: positive(style.lineHeight, `${key}.lineHeight`),
        weight: number(style.weight, `${key}.weight`),
        letterSpacing: number(style.letterSpacing, `${key}.letterSpacing`),
      };
      if (!weights.includes(parsed.weight)) {
        fail(`${key}.weight`, 'must be one of the weights in font.weight');
      }
      return [name, parsed];
    }),
  );

  const space = object(root.space, 'space');
  onlyKeys(space, ['unit'], 'space');

  return {
    color,
    font: { family: family as string[], weight },
    text,
    space: { unit: positive(space.unit, 'space.unit') },
    size: numbers(root.size, 'size'),
    radius: numbers(root.radius, 'radius'),
    breakpoint: numbers(root.breakpoint, 'breakpoint'),
    container: numbers(root.container ?? {}, 'container'),
  };
}

function rem(px: number): string {
  return `${String(px / 16)}rem`;
}

function fontName(name: string): string {
  return /^[A-Za-z-]+$/.test(name) ? name : `'${name}'`;
}

// Tailwind has one namespace for w-, h- and size-, so a size that is only a
// width or only a height (switch-w) goes to its own namespace, giving w-switch.
function sizeVariable(name: string): string {
  if (name.endsWith('-w')) return `--width-${name.slice(0, -2)}`;
  if (name.endsWith('-h')) return `--height-${name.slice(0, -2)}`;
  return `--spacing-${name}`;
}

function sizeClasses(name: string): string {
  if (name.endsWith('-w')) return `w-${name.slice(0, -2)}`;
  if (name.endsWith('-h')) return `h-${name.slice(0, -2)}`;
  return `h-${name}, w-${name}, size-${name}, min-h-${name}`;
}

const header =
  'Generated by packages/tokens/scripts/build-theme.ts from src/tokens.json. Do not edit; change tokens.json and run npm run tokens:build.';

export function themeCss(tokens: TokenFile): string {
  // static: Tailwind otherwise drops the variables no class uses, and the
  // style guide and the rare inline style read them directly.
  const lines = [
    `/* ${header} */`,
    '',
    '@theme static {',
    '  --*: initial;',
    '',
  ];
  const add = (name: string, value: string) => {
    lines.push(`  ${name}: ${value};`);
  };

  for (const [name, hex] of Object.entries(tokens.color)) {
    add(`--color-${name}`, hex);
  }
  lines.push('');
  add('--font-sans', tokens.font.family.map(fontName).join(', '));
  for (const [name, weight] of Object.entries(tokens.font.weight)) {
    add(`--font-weight-${name}`, String(weight));
  }
  lines.push('');
  for (const [name, style] of Object.entries(tokens.text)) {
    add(`--text-${name}`, rem(style.size));
    add(`--text-${name}--line-height`, String(style.lineHeight));
    add(`--text-${name}--letter-spacing`, `${String(style.letterSpacing)}em`);
    add(`--text-${name}--font-weight`, String(style.weight));
  }
  lines.push('');
  add('--spacing', rem(tokens.space.unit));
  for (const [name, px] of Object.entries(tokens.size)) {
    add(sizeVariable(name), rem(px));
  }
  lines.push('');
  for (const [name, px] of Object.entries(tokens.radius)) {
    add(`--radius-${name}`, `${String(px)}px`);
  }
  lines.push('');
  for (const [name, px] of Object.entries(tokens.breakpoint)) {
    add(`--breakpoint-${name}`, rem(px));
  }
  for (const [name, px] of Object.entries(tokens.container)) {
    add(`--container-${name}`, rem(px));
  }
  if (lines.at(-1) === '') lines.pop();
  lines.push('}', '');
  return lines.join('\n');
}

function use(key: string): string {
  const text = uses[key];
  if (text === undefined) {
    throw new Error(`src/guide.ts: ${key} has no use. Add one to uses.`);
  }
  return text;
}

function table(head: string[], rows: string[][]): string[] {
  return [
    `| ${head.join(' | ')} |`,
    `| ${head.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.join(' | ')} |`),
    '',
  ];
}

function code(classes: string): string {
  return classes
    .split(', ')
    .map((name) => `\`${name}\``)
    .join(', ');
}

export function referenceMd(tokens: TokenFile): string {
  const out = [
    '# Design tokens: the class reference',
    '',
    header,
    '',
    "The theme wipes Tailwind's default values, so only the classes below exist. Any class listed here counts as a token (web.md rule 6), including any step of the spacing unit. Anything else needs a person.",
    '',
    '## Colour',
    '',
    ...table(
      ['Token', 'Classes', 'Value', 'Use'],
      Object.entries(tokens.color).map(([name, hex]) => [
        name,
        code(`bg-${name}, text-${name}, border-${name}, outline-${name}`),
        hex,
        use(`color.${name}`),
      ]),
    ),
    '## Type',
    '',
    `Family: \`font-sans\` (${tokens.font.family.join(', ')}), the page default. Weights: ${Object.entries(
      tokens.font.weight,
    )
      .map(([name, weight]) => `\`font-${name}\` (${String(weight)})`)
      .join(
        ', ',
      )} only. Each style sets size, line height, weight and letter spacing in one class.`,
    '',
    ...table(
      [
        'Token',
        'Class',
        'Size (px)',
        'Line height',
        'Weight',
        'Letter spacing',
        'Use',
      ],
      Object.entries(tokens.text).map(([name, style]) => [
        name,
        code(`text-${name}`),
        String(style.size),
        String(style.lineHeight),
        String(style.weight),
        `${String(style.letterSpacing)}em`,
        use(`text.${name}`),
      ]),
    ),
    '## Spacing',
    '',
    `The unit is ${String(tokens.space.unit)} px, so a class number is px ÷ ${String(tokens.space.unit)}: \`p-4\` is ${String(4 * tokens.space.unit)} px. Every padding, margin, gap, inset, width and height class takes any step, halves included (\`px-3.5\`).`,
    '',
    '## Sizes',
    '',
    ...table(
      ['Token', 'Classes', 'Value (px)', 'Use'],
      Object.entries(tokens.size).map(([name, px]) => [
        name,
        code(sizeClasses(name)),
        String(px),
        use(`size.${name}`),
      ]),
    ),
    '## Radius',
    '',
    ...table(
      ['Token', 'Class', 'Value (px)', 'Use'],
      Object.entries(tokens.radius).map(([name, px]) => [
        name,
        code(`rounded-${name}`),
        String(px),
        use(`radius.${name}`),
      ]),
    ),
    '## Breakpoint',
    '',
    ...table(
      ['Token', 'Prefix', 'Value (px)', 'Use'],
      Object.entries(tokens.breakpoint).map(([name, px]) => [
        name,
        code(`${name}:`),
        String(px),
        use(`breakpoint.${name}`),
      ]),
    ),
  ];

  const containers = Object.entries(tokens.container);
  out.push('## Container sizes', '');
  if (containers.length === 0) {
    out.push(
      'None yet. A component that needs a container query gets its sizes added to tokens.json through its own design, reviewed by a person.',
      '',
    );
  } else {
    out.push(
      ...table(
        ['Token', 'Prefix', 'Value (px)'],
        containers.map(([name, px]) => [name, code(`@${name}:`), String(px)]),
      ),
    );
  }

  out.push(
    "## Tailwind's own classes the design uses",
    '',
    'These are not theme values, so they survive the wipe.',
    '',
    ...table(
      ['Classes', 'Value', 'Use'],
      builtIns.map((row) => [`\`${row.classes}\``, row.value, row.use]),
    ),
    '## Prefixes',
    '',
    ...table(
      ['Prefix', 'Use'],
      prefixes.map((row) => [`\`${row.prefix}\``, row.use]),
    ),
    '## Not allowed',
    '',
    ...banned.map((habit) => `- ${habit}`),
    '',
  );
  return out.join('\n');
}

export function build(json: string): { css: string; reference: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch (error) {
    throw new Error(`tokens.json is not valid JSON: ${String(error)}`, {
      cause: error,
    });
  }
  const tokens = parseTokens(raw);
  return { css: themeCss(tokens), reference: referenceMd(tokens) };
}

function main(check: boolean): void {
  const at = (path: string) => new URL(`../${path}`, import.meta.url);
  const { css, reference } = build(readFileSync(at('src/tokens.json'), 'utf8'));
  const outputs = [
    ['theme.css', css],
    ['reference.md', reference],
  ] as const;

  if (!check) {
    for (const [path, text] of outputs) writeFileSync(at(path), text);
    return;
  }
  const stale = outputs
    .filter(([path, text]) => readFileSync(at(path), 'utf8') !== text)
    .map(([path]) => `packages/tokens/${path}`);
  if (stale.length > 0) {
    console.error(
      `${stale.join(' and ')} ${stale.length === 1 ? 'differs' : 'differ'} from tokens.json. Run npm run tokens:build and commit the result; never edit them by hand.`,
    );
    process.exit(1);
  }
}

if (import.meta.main) main(process.argv.includes('--check'));
