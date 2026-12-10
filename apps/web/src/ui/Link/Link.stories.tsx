import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Link } from './Link';

/**
 * Sample text for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see the
 * letters and how the line breaks.
 */
const samples = {
  before: {
    ro: 'Rețeta a fost importată de pe ',
    en: 'This recipe was imported from ',
  },
  source: { ro: 'pagina sursă a bucătăresei', en: 'the cook’s source page' },
  forgot: { ro: 'Ți-ai uitat parola?', en: 'Forgot your password?' },
  recipe: {
    ro: 'Sarmale în foi de varză murată',
    en: 'Cabbage rolls in sour leaves',
  },
  recipeNote: {
    ro: 'Fel principal · 3 ore și 30 de minute',
    en: 'Main course · 3 hours 30 minutes',
  },
  underlined: { ro: 'Subliniat', en: 'Underlined' },
  external: { ro: 'Pagină externă', en: 'External page' },
  bare: { ro: 'Fără stil', en: 'Bare' },
};

type Sample = keyof typeof samples;

function sample(name: Sample, locale: unknown) {
  return samples[name][locale === 'en-US' ? 'en' : 'ro'];
}

/** The browser reports the ink colour #111111 as rgb numbers. */
const inkInBrowser = 'rgb(17, 17, 17)';

const sampleClasses = {
  sentence: 'text-body text-ink',
  row: 'flex flex-col gap-1 py-3 border-b border-line',
  rowTitle: 'text-body font-medium text-ink',
  rowNote: 'text-small text-grey',
};

const meta = {
  title: 'Blocks/Link',
  tags: ['!dev'],
  component: Link,
  parameters: { layout: 'padded' },
  argTypes: {
    look: { control: 'select', options: ['underlined', 'bare'] },
  },
} satisfies Meta<typeof Link>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Underlined: Story = {
  args: { href: '#am-uitat-parola', children: samples.forgot.ro },
  render: (args, { globals }) => (
    <p className={sampleClasses.sentence}>
      <Link {...args}>{sample('forgot', globals.locale)}</Link>
    </p>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link');
    const style = getComputedStyle(link);
    await expect(style.textDecorationLine).toBe('underline');
    await expect(style.textDecorationThickness).toBe('1px');
    await expect(style.textUnderlineOffset).toBe('4px');
    await expect(style.fontWeight).toBe('500');
    await expect(style.color).toBe(inkInBrowser);
  },
};

export const PointerOver: Story = {
  ...Underlined,
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link');
    await userEvent.hover(link);
    await waitFor(() =>
      expect(getComputedStyle(link).textDecorationThickness).toBe('2px'),
    );
  },
};

export const Focused: Story = {
  ...Underlined,
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link');
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(getComputedStyle(link).outlineWidth).toBe('2px');
    await expect(getComputedStyle(link).outlineColor).toBe(inkInBrowser);
  },
};

/** Inside a sentence, opening the source page of an imported recipe in a new tab. */
export const External: Story = {
  args: {
    href: 'https://example.com/sarmale',
    isExternal: true,
    children: samples.source.ro,
  },
  render: (args, { globals }) => (
    <p className={sampleClasses.sentence}>
      {sample('before', globals.locale)}
      <Link {...args}>{sample('source', globals.locale)}</Link>.
    </p>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link');
    await expect(link.getAttribute('target')).toBe('_blank');
    await expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  },
};

function RecipeRow({ title, note }: { title: string; note: string }) {
  return (
    <span className={sampleClasses.row}>
      <span className={sampleClasses.rowTitle}>{title}</span>
      <span className={sampleClasses.rowNote}>{note}</span>
    </span>
  );
}

/** A whole recipe row as one link: the row brings its own look, the link adds only the focus ring. */
export const Bare: Story = {
  args: { href: '#sarmale', look: 'bare', children: samples.recipe.ro },
  render: (args, { globals }) => (
    <Link {...args}>
      <RecipeRow
        title={sample('recipe', globals.locale)}
        note={sample('recipeNote', globals.locale)}
      />
    </Link>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link');
    await expect(getComputedStyle(link).textDecorationLine).toBe('none');
    await userEvent.tab();
    await expect(getComputedStyle(link).outlineWidth).toBe('2px');
  },
};

const boardClasses = {
  board: 'flex flex-col gap-6 p-4 desk:p-8',
  item: 'flex flex-col gap-2',
  label: 'text-label text-grey uppercase',
};

/** Both looks and the external link side by side, for the picture check. */
const board: Story = {
  args: Underlined.args,
  parameters: { controls: { disable: true } },
  render: (_args, { globals }) => (
    <div className={boardClasses.board}>
      <div className={boardClasses.item}>
        <p className={boardClasses.label}>
          {sample('underlined', globals.locale)}
        </p>
        <p className={sampleClasses.sentence}>
          <Link href="#am-uitat-parola">
            {sample('forgot', globals.locale)}
          </Link>
        </p>
      </div>
      <div className={boardClasses.item}>
        <p className={boardClasses.label}>
          {sample('external', globals.locale)}
        </p>
        <p className={sampleClasses.sentence}>
          {sample('before', globals.locale)}
          <Link href="https://example.com/sarmale" isExternal>
            {sample('source', globals.locale)}
          </Link>
          .
        </p>
      </div>
      <div className={boardClasses.item}>
        <p className={boardClasses.label}>{sample('bare', globals.locale)}</p>
        <Link href="#sarmale" look="bare">
          <RecipeRow
            title={sample('recipe', globals.locale)}
            note={sample('recipeNote', globals.locale)}
          />
        </Link>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('link')).toHaveLength(3);
  },
};

export const BoardPhone: Story = {
  ...board,
  globals: { viewport: { value: 'phone' } },
};

export const BoardDesktop: Story = {
  ...board,
  globals: { viewport: { value: 'desktop' } },
};
