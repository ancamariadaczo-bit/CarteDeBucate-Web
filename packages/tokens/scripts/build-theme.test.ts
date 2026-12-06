import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sizeVariable } from '../src/size-variable';
import { build, parseTokens } from './build-theme';

const sample = {
  color: { ink: '#111111', 'ink-hover': '#2E2E2E' },
  font: {
    family: ['Jost', 'Open Sans', 'sans-serif'],
    weight: { light: 300, medium: 500 },
  },
  text: {
    display: { size: 64, lineHeight: 0.98, weight: 300, letterSpacing: -0.035 },
    body: { size: 17, lineHeight: 1.45, weight: 500, letterSpacing: 0 },
  },
  space: { unit: 4 },
  size: { control: 46, 'switch-w': 60, 'switch-h': 34 },
  radius: { pill: 999, field: 12 },
  breakpoint: { desk: 900 },
  container: { card: 320 },
};

function themeOf(tokens: unknown): string {
  return build(JSON.stringify(tokens)).css;
}

function without(path: string[]): unknown {
  const copy = structuredClone(sample) as Record<string, unknown>;
  let parent = copy;
  for (const key of path.slice(0, -1))
    parent = parent[key] as Record<string, unknown>;
  Reflect.deleteProperty(parent, path.at(-1) as string);
  return copy;
}

describe('theme.css', () => {
  const css = themeOf(sample);

  it('wipes Tailwind’s default theme first and keeps every variable', () => {
    expect(css).toMatch(/@theme static \{\n {2}--\*: initial;\n/);
  });

  it('writes colours as they are', () => {
    expect(css).toContain('--color-ink: #111111;');
    expect(css).toContain('--color-ink-hover: #2E2E2E;');
  });

  it('writes the font family, quoting names with spaces, and the weights', () => {
    expect(css).toContain("--font-sans: Jost, 'Open Sans', sans-serif;");
    expect(css).toContain('--font-weight-light: 300;');
    expect(css).toContain('--font-weight-medium: 500;');
  });

  it('writes each type style in rem with its line height, letter spacing and weight', () => {
    expect(css).toContain('--text-display: 4rem;');
    expect(css).toContain('--text-display--line-height: 0.98;');
    expect(css).toContain('--text-display--letter-spacing: -0.035em;');
    expect(css).toContain('--text-display--font-weight: 300;');
    expect(css).toContain('--text-body: 1.0625rem;');
    expect(css).toContain('--text-body--letter-spacing: 0em;');
  });

  it('writes the spacing unit and named sizes in rem', () => {
    expect(css).toContain('--spacing: 0.25rem;');
    expect(css).toContain('--spacing-control: 2.875rem;');
  });

  it('gives a width-only or height-only size its own namespace', () => {
    expect(css).toContain('--width-switch: 3.75rem;');
    expect(css).toContain('--height-switch: 2.125rem;');
    expect(css).not.toContain('--spacing-switch');
  });

  it('writes radii in px and the breakpoint in rem', () => {
    expect(css).toContain('--radius-pill: 999px;');
    expect(css).toContain('--radius-field: 12px;');
    expect(css).toContain('--breakpoint-desk: 56.25rem;');
  });

  it('keeps container sizes, which the wipe would otherwise remove', () => {
    expect(css).toContain('--container-card: 20rem;');
  });

  it('works without a container group', () => {
    expect(themeOf(without(['container']))).not.toContain('--container-');
  });
});

describe('broken tokens', () => {
  const cases: [string, unknown, string][] = [
    [
      'an unknown group',
      { ...sample, shadow: { md: 4 } },
      'shadow is not a known group',
    ],
    ['a missing group', without(['radius']), 'radius is missing'],
    [
      'a missing type value',
      without(['text', 'body', 'lineHeight']),
      'text.body.lineHeight is missing',
    ],
    [
      'an unknown type key',
      { ...sample, text: { body: { ...sample.text.body, colour: 1 } } },
      'text.body.colour is not a known key',
    ],
    [
      'a value that is not a number',
      { ...sample, size: { control: '46px' } },
      'size.control must be a number',
    ],
    [
      'a zero size',
      { ...sample, radius: { pill: 0 } },
      'radius.pill must be above 0',
    ],
    [
      'a colour that is not hex',
      { ...sample, color: { ink: 'black' } },
      'color.ink must be a hex colour',
    ],
    [
      'a weight the font does not ship',
      { ...sample, text: { body: { ...sample.text.body, weight: 700 } } },
      'text.body.weight must be one of the weights',
    ],
    [
      'an empty family',
      { ...sample, font: { ...sample.font, family: [] } },
      'font.family must be a list',
    ],
    [
      'a name with capitals',
      { ...sample, color: { Ink: '#111111' } },
      'color.Ink must be lowercase',
    ],
    [
      'a list where a group belongs',
      { ...sample, space: [4] },
      'space must be an object',
    ],
  ];

  it.each(cases)('stops on %s and names the key', (_, tokens, message) => {
    expect(() => themeOf(tokens)).toThrow(message);
  });

  it('stops on text that is not JSON', () => {
    expect(() => build('{ "color": ')).toThrow('tokens.json is not valid JSON');
  });

  it('names a token that has no use', () => {
    expect(() =>
      build(JSON.stringify({ ...sample, color: { unused: '#123456' } })),
    ).toThrow('color.unused has no use');
  });
});

describe('the committed files', () => {
  const json = readFileSync(
    new URL('../src/tokens.json', import.meta.url),
    'utf8',
  );
  const tokens = parseTokens(JSON.parse(json) as unknown);
  const css = readFileSync(new URL('../theme.css', import.meta.url), 'utf8');
  const reference = readFileSync(
    new URL('../reference.md', import.meta.url),
    'utf8',
  );

  it('match what the script makes from tokens.json', () => {
    expect(build(json)).toEqual({ css, reference });
  });

  const variables: Record<string, (name: string) => string> = {
    color: (name) => `--color-${name}`,
    text: (name) => `--text-${name}`,
    size: sizeVariable,
    radius: (name) => `--radius-${name}`,
    breakpoint: (name) => `--breakpoint-${name}`,
    container: (name) => `--container-${name}`,
  };
  const named: Record<string, object> = {
    color: tokens.color,
    text: tokens.text,
    size: tokens.size,
    radius: tokens.radius,
    breakpoint: tokens.breakpoint,
    container: tokens.container,
  };
  const rows = Object.entries(named).flatMap(([group, entries]) =>
    Object.keys(entries).map((name) => ({ group, name })),
  );

  it.each(rows)(
    'list $group.$name in theme.css and reference.md',
    ({ group, name }) => {
      const variable = variables[group]?.(name);
      expect(css).toContain(`\n  ${String(variable)}: `);
      expect(reference).toContain(`| ${name} |`);
    },
  );
});
