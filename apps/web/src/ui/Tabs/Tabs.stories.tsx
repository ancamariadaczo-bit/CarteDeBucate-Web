import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Tabs, Text, type TabsProps } from '..';

/**
 * Sample sections for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see the
 * letters and how a long row scrolls on a phone.
 */
const sections = {
  account: {
    ro: { text: 'Cont', content: 'Adresa de e-mail și parola contului tău.' },
    en: { text: 'Account', content: 'Your account email and password.' },
  },
  look: {
    ro: { text: 'Aspect', content: 'Mărimea literelor și fotografiile.' },
    en: { text: 'Look', content: 'Text size and photos.' },
  },
  backup: {
    ro: {
      text: 'Copii de siguranță',
      content: 'Descarcă toate rețetele într-un singur fișier.',
    },
    en: { text: 'Backups', content: 'Download every recipe in one file.' },
  },
  extension: {
    ro: {
      text: 'Extensia pentru browser',
      content: 'Salvează rețete direct din paginile pe care le citești.',
    },
    en: {
      text: 'Browser extension',
      content: 'Save recipes straight from the pages you read.',
    },
  },
  language: {
    ro: { text: 'Limbă', content: 'Alege limba în care vezi aplicația.' },
    en: { text: 'Language', content: 'Choose the language of the app.' },
  },
  notifications: {
    ro: {
      text: 'Notificări',
      content: 'Mesajele pe care ți le trimitem pe e-mail.',
    },
    en: { text: 'Notifications', content: 'The emails we send you.' },
  },
};

type Section = keyof typeof sections;

const label = { ro: 'Secțiunile setărilor', en: 'Settings sections' };

const fewSections: Section[] = ['account', 'look', 'backup'];

const allSections = Object.keys(sections) as Section[];

function language(locale: unknown) {
  return locale === 'en-US' ? 'en' : 'ro';
}

function tabsFor(names: Section[], locale: unknown): TabsProps['tabs'] {
  return names.map((name) => {
    const { text, content } = sections[name][language(locale)];
    return { id: name, text, content: <Text look="body">{content}</Text> };
  });
}

/** The names of the board's rows, in both languages. */
const boardNames = {
  firstChosen: { ro: 'Prima aleasă', en: 'First chosen' },
  otherChosen: { ro: 'Alta aleasă', en: 'Another chosen' },
  many: {
    ro: 'Multe secțiuni (pe telefon rândul se derulează în lateral)',
    en: 'Many sections (on a phone the row scrolls sideways)',
  },
  tryIt: { ro: 'Încearcă', en: 'Try it' },
  tryItHint: {
    ro: 'Treci cu mouse-ul peste un nume, apasă Tab, apoi săgețile.',
    en: 'Point at a name, press Tab, then the arrow keys.',
  },
};

function boardName(name: keyof typeof boardNames, locale: unknown) {
  return boardNames[name][language(locale)];
}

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
    label: label.ro,
    tabs: tabsFor(fewSections, 'ro-RO'),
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
    args: { ...args, tabs: tabsFor(names, 'ro-RO') },
    render: (storyArgs, { globals }) => (
      <Tabs
        {...storyArgs}
        label={label[language(globals.locale)]}
        tabs={tabsFor(names, globals.locale)}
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
      sections.account.ro.content,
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
      sections.look.ro.text,
    );
    await userEvent.click(
      canvas.getByRole('tab', { name: sections.backup.ro.text }),
    );
    await expect(args.onSelectionChange).toHaveBeenCalledWith('backup');
    await expect(canvas.getByRole('tab', { selected: true })).toHaveTextContent(
      sections.look.ro.text,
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
      sections.look.ro.text,
    );
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith('look');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent(
      sections.look.ro.content,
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
  render: (_args, { globals }) => {
    const name = (key: keyof typeof boardNames) =>
      boardName(key, globals.locale);
    const spoken = label[language(globals.locale)];
    return (
      <div className={boardClasses.page}>
        <BoardRow name={name('firstChosen')}>
          <Tabs label={spoken} tabs={tabsFor(fewSections, globals.locale)} />
        </BoardRow>
        <BoardRow name={name('otherChosen')}>
          <Tabs
            label={spoken}
            tabs={tabsFor(fewSections, globals.locale)}
            selectedKey="backup"
          />
        </BoardRow>
        <BoardRow name={name('many')}>
          <Tabs label={spoken} tabs={tabsFor(allSections, globals.locale)} />
        </BoardRow>
        <BoardRow name={`${name('tryIt')}: ${name('tryItHint')}`}>
          <Tabs label={spoken} tabs={tabsFor(allSections, globals.locale)} />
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
