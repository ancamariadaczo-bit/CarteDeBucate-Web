import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Tabs, Text, type TabsProps } from '..';
import { sampleFor } from '../storySamples';

/**
 * Sample sections for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see the
 * letters and how a long row scrolls on a phone.
 */
const sections = {
  account: {
    'ro-RO': {
      text: 'Cont',
      content: 'Adresa de e-mail și parola contului tău.',
    },
    'en-US': { text: 'Account', content: 'Your account email and password.' },
  },
  look: {
    'ro-RO': { text: 'Aspect', content: 'Mărimea literelor și fotografiile.' },
    'en-US': { text: 'Look', content: 'Text size and photos.' },
  },
  backup: {
    'ro-RO': {
      text: 'Copii de siguranță',
      content: 'Descarcă toate rețetele într-un singur fișier.',
    },
    'en-US': { text: 'Backups', content: 'Download every recipe in one file.' },
  },
  extension: {
    'ro-RO': {
      text: 'Extensia pentru browser',
      content: 'Salvează rețete direct din paginile pe care le citești.',
    },
    'en-US': {
      text: 'Browser extension',
      content: 'Save recipes straight from the pages you read.',
    },
  },
  language: {
    'ro-RO': { text: 'Limbă', content: 'Alege limba în care vezi aplicația.' },
    'en-US': { text: 'Language', content: 'Choose the language of the app.' },
  },
  notifications: {
    'ro-RO': {
      text: 'Notificări',
      content: 'Mesajele pe care ți le trimitem pe e-mail.',
    },
    'en-US': { text: 'Notifications', content: 'The emails we send you.' },
  },
};

type Section = keyof typeof sections;

const label = {
  'ro-RO': 'Secțiunile setărilor',
  'en-US': 'Settings sections',
};

const fewSections: Section[] = ['account', 'look', 'backup'];

const allSections = Object.keys(sections) as Section[];

/** The toolbar's default language, for the args a story shows in its controls. */
const romanian = { globals: { locale: 'ro-RO' } };

function tabsFor(
  names: Section[],
  context: Pick<StoryContext, 'globals'>,
): TabsProps['tabs'] {
  return names.map((name) => {
    const { text, content } = sampleFor(sections[name], context);
    return { id: name, text, content: <Text look="body">{content}</Text> };
  });
}

/** The names of the board's rows, in both languages. */
const boardNames = {
  firstChosen: { 'ro-RO': 'Prima aleasă', 'en-US': 'First chosen' },
  otherChosen: { 'ro-RO': 'Alta aleasă', 'en-US': 'Another chosen' },
  many: {
    'ro-RO': 'Multe secțiuni (pe telefon rândul se derulează în lateral)',
    'en-US': 'Many sections (on a phone the row scrolls sideways)',
  },
  tryIt: { 'ro-RO': 'Încearcă', 'en-US': 'Try it' },
  tryItHint: {
    'ro-RO': 'Treci cu mouse-ul peste un nume, apasă Tab, apoi săgețile.',
    'en-US': 'Point at a name, press Tab, then the arrow keys.',
  },
};

/** Colours as the browser reports them, for the look checks below. */
const colours = {
  ink: 'rgb(17, 17, 17)',
  grey: 'rgb(90, 90, 90)',
  offText: 'rgb(138, 138, 138)',
};

const meta = {
  title: 'Blocks/Tabs',
  component: Tabs,
  args: {
    label: label['ro-RO'],
    tabs: tabsFor(fewSections, romanian),
    onSelectionChange: fn(),
  },
  tags: ['!dev'],
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

function sectionsStory(
  names: Section[],
  args: Pick<TabsProps, 'selectedKey'> = {},
): Story {
  return {
    args: { ...args, tabs: tabsFor(names, romanian) },
    render: (storyArgs, context) => (
      <Tabs
        {...storyArgs}
        label={sampleFor(label, context)}
        tabs={tabsFor(names, context)}
      />
    ),
  };
}

/** Without a chosen tab from the screen, the first one starts chosen. */
export const FirstChosen: Story = {
  ...sectionsStory(fewSections),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [chosen, other] = canvas.getAllByRole('tab');
    if (!chosen || !other) throw new Error('The row has too few tabs.');
    await expect(chosen).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent(
      sections.account['ro-RO'].content,
    );
    await expect(chosen.getBoundingClientRect().height).toBe(52);
    await waitFor(() =>
      expect(getComputedStyle(chosen).color).toBe(colours.ink),
    );
    await waitFor(() =>
      expect(getComputedStyle(chosen).borderBottomColor).toBe(colours.ink),
    );
    await expect(getComputedStyle(chosen).borderBottomWidth).toBe('3px');
    await expect(getComputedStyle(other).color).toBe(colours.grey);
    await expect(getComputedStyle(other).borderBottomColor).toBe(
      'rgba(0, 0, 0, 0)',
    );
    await expect(
      other.getBoundingClientRect().left - chosen.getBoundingClientRect().right,
    ).toBe(28);
    const row = canvas.getByRole('tablist');
    await expect(getComputedStyle(row).overflowY).toBe('hidden');
    await expect(getComputedStyle(row).borderBottomColor).toBe(colours.ink);
    await expect(chosen.getBoundingClientRect().bottom).toBe(
      row.getBoundingClientRect().bottom,
    );
  },
};

/** The screen keeps the chosen tab, here the second one. */
export const OtherChosen: Story = {
  ...sectionsStory(fewSections, { selectedKey: 'look' }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('tab', { selected: true })).toHaveTextContent(
      sections.look['ro-RO'].text,
    );
    await userEvent.click(
      canvas.getByRole('tab', { name: sections.backup['ro-RO'].text }),
    );
    await expect(args.onSelectionChange).toHaveBeenCalledWith('backup');
    await expect(canvas.getByRole('tab', { selected: true })).toHaveTextContent(
      sections.look['ro-RO'].text,
    );
  },
};

/** The pointer over an unchosen tab draws a grey line; over the chosen one nothing changes. */
export const PointerOver: Story = {
  ...sectionsStory(fewSections),
  play: async ({ canvasElement }) => {
    const [chosen, other] = within(canvasElement).getAllByRole('tab');
    if (!chosen || !other) throw new Error('The row has too few tabs.');
    await userEvent.hover(other);
    await waitFor(() =>
      expect(getComputedStyle(other).borderBottomColor).toBe(colours.offText),
    );
    await expect(getComputedStyle(other).color).toBe(colours.ink);
    await userEvent.hover(chosen);
    await waitFor(() =>
      expect(getComputedStyle(chosen).borderBottomColor).toBe(colours.ink),
    );
  },
};

/** Tab reaches the chosen tab and the arrow keys move between tabs. */
export const Focused: Story = {
  ...sectionsStory(fewSections),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const chosen = canvas.getByRole('tab', { selected: true });
    await expect(chosen).toHaveFocus();
    const name = chosen.firstElementChild;
    if (!(name instanceof HTMLElement)) throw new Error('No tab name.');
    await expect(getComputedStyle(name).outlineWidth).toBe('2px');
    await expect(getComputedStyle(name).outlineColor).toBe(colours.ink);
    await expect(getComputedStyle(chosen).borderBottomLeftRadius).toBe('0px');
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { selected: true })).toHaveTextContent(
      sections.look['ro-RO'].text,
    );
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith('look');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent(
      sections.look['ro-RO'].content,
    );
  },
};

/** On a phone a row of many names scrolls sideways instead of wrapping. */
export const ManyOnPhone: Story = {
  ...sectionsStory(allSections),
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole('tablist');
    await expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
    await userEvent.tab();
    await userEvent.keyboard('{End}');
    await waitFor(() => expect(row.scrollLeft).toBeGreaterThan(0));
    await expect(row.scrollTop).toBe(0);
    for (const tab of canvas.getAllByRole('tab')) {
      await expect(tab.getBoundingClientRect().height).toBe(52);
    }
  },
};

const boardClasses = {
  page: 'flex flex-col gap-10 p-4 desk:p-8',
  row: 'flex flex-col gap-3',
  rowName: 'text-label text-grey uppercase',
};

function BoardRow({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section className={boardClasses.row} aria-label={name}>
      <p className={boardClasses.rowName}>{name}</p>
      {children}
    </section>
  );
}

/**
 * Every state of the tabs, for the catalog page and the picture check. The
 * last row is live, because pointer over and keyboard focus only show when a
 * person points at a tab or tabs to it.
 */
const board: Story = {
  parameters: { controls: { disable: true } },
  render: (_args, context) => {
    const name = (key: keyof typeof boardNames) =>
      sampleFor(boardNames[key], context);
    const spoken = sampleFor(label, context);
    return (
      <div className={boardClasses.page}>
        <BoardRow name={name('firstChosen')}>
          <Tabs label={spoken} tabs={tabsFor(fewSections, context)} />
        </BoardRow>
        <BoardRow name={name('otherChosen')}>
          <Tabs
            label={spoken}
            tabs={tabsFor(fewSections, context)}
            selectedKey="backup"
          />
        </BoardRow>
        <BoardRow name={name('many')}>
          <Tabs label={spoken} tabs={tabsFor(allSections, context)} />
        </BoardRow>
        <BoardRow name={`${name('tryIt')}: ${name('tryItHint')}`}>
          <Tabs label={spoken} tabs={tabsFor(allSections, context)} />
        </BoardRow>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('tablist')).toHaveLength(4);
  },
};

/** The board at the phone width, where the long rows scroll sideways. */
export const BoardPhone: Story = {
  ...board,
  globals: { viewport: { value: 'phone' } },
};

/** The board at the desktop width. */
export const BoardDesktop: Story = {
  ...board,
  globals: { viewport: { value: 'desktop' } },
};
