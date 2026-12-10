import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Select, type SelectItem, type SelectProps } from './Select';

/**
 * Sample text for Storybook only; the app passes its own translated text. The
 * items are the recipe statuses the app has today. Romanian comes first and
 * uses ă î ț and the longest word, so we can see the letters and the widest
 * trigger.
 */
const samples = {
  'ro-RO': {
    label: 'Stare',
    statuses: [
      { id: 'saved', text: 'Salvată' },
      { id: 'to-try', text: 'De încercat' },
      { id: 'tried', text: 'Încercată' },
      { id: 'favourite', text: 'Favorită' },
      { id: 'needs-changes', text: 'Necesită modificări' },
      { id: 'not-again', text: 'Nu mai repet' },
    ],
  },
  'en-US': {
    label: 'Status',
    statuses: [
      { id: 'saved', text: 'Saved' },
      { id: 'to-try', text: 'To try' },
      { id: 'tried', text: 'Tried' },
      { id: 'favourite', text: 'Favourite' },
      { id: 'needs-changes', text: 'Needs changes' },
      { id: 'not-again', text: 'Not again' },
    ],
  },
} satisfies Record<string, { label: string; statuses: SelectItem[] }>;

/** The names of the board's rows and columns, in both languages. */
const boardNames = {
  'ro-RO': {
    rest: 'În repaus',
    notAvailable: 'Indisponibil',
    longWords: 'Cuvinte lungi',
    tryIt: 'Încearcă',
    labelShown: 'Cu etichetă',
    labelHidden: 'Etichetă doar rostită',
    tryItHint:
      'Treci cu mouse-ul peste ea, apasă Tab, apoi Enter și săgețile, sau click.',
  },
  'en-US': {
    rest: 'At rest',
    notAvailable: 'Not available',
    longWords: 'Long words',
    tryIt: 'Try it',
    labelShown: 'Label shown',
    labelHidden: 'Label only spoken',
    tryItHint: 'Point at it, press Tab, then Enter and the arrows, or click.',
  },
};

function inLocale<T>(values: Record<'ro-RO' | 'en-US', T>, locale: unknown) {
  return locale === 'en-US' ? values['en-US'] : values['ro-RO'];
}

/** Colours as the browser reports them, for the look checks below. */
const colours = {
  ink: 'rgb(17, 17, 17)',
  paper: 'rgb(255, 255, 255)',
  paperHover: 'rgb(243, 243, 243)',
  paperPressed: 'rgb(228, 228, 228)',
  tint: 'rgb(237, 237, 237)',
  line: 'rgb(222, 222, 222)',
  offText: 'rgb(138, 138, 138)',
};

/**
 * Holds the chosen id, as a screen does, so a story can be tried: Select
 * shows the value it is given and only reports a new choice.
 */
function LiveSelect({ value, onChange, ...props }: SelectProps) {
  const [chosen, setChosen] = useState(value);
  return (
    <Select
      {...props}
      value={chosen}
      onChange={(id) => {
        setChosen(id);
        onChange?.(id);
      }}
    />
  );
}

const meta = {
  title: 'Blocks/Select',
  component: Select,
  args: {
    label: samples['ro-RO'].label,
    isLabelHidden: true,
    items: samples['ro-RO'].statuses,
    value: 'to-try',
    onChange: fn(),
  },
  tags: ['!dev'],
  render: (args, { globals }) => {
    const sample = inLocale(samples, globals.locale);
    return (
      <LiveSelect {...args} label={sample.label} items={sample.statuses} />
    );
  },
} satisfies Meta<typeof Select>;

export default meta;

type Story = StoryObj<typeof meta>;

const storyClasses = { inset: 'p-4' };

function triggerOf(canvasElement: HTMLElement) {
  return within(canvasElement).getByRole('button');
}

export const Closed: Story = {
  play: async ({ canvasElement }) => {
    const trigger = triggerOf(canvasElement);
    await expect(trigger).toHaveTextContent('De încercat');
    await expect(trigger).toHaveAccessibleName(/Stare/);
    await expect(trigger.getBoundingClientRect().height).toBe(44);
    await expect(getComputedStyle(trigger).textTransform).toBe('uppercase');
    await expect(getComputedStyle(trigger).borderColor).toBe(colours.ink);
    await expect(screen.queryByRole('listbox')).toBeNull();
  },
};

export const LabelShown: Story = {
  args: { isLabelHidden: false },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Stare')).toBeVisible();
    await expect(triggerOf(canvasElement)).toHaveAccessibleName(/Stare/);
  },
};

export const PointerOver: Story = {
  play: async ({ canvasElement }) => {
    const trigger = triggerOf(canvasElement);
    await userEvent.hover(trigger);
    await waitFor(() =>
      expect(getComputedStyle(trigger).backgroundColor).toBe(
        colours.paperHover,
      ),
    );
  },
};

export const Focused: Story = {
  play: async ({ canvasElement }) => {
    const trigger = triggerOf(canvasElement);
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(getComputedStyle(trigger).outlineWidth).toBe('2px');
    await expect(getComputedStyle(trigger).outlineColor).toBe(colours.ink);
  },
};

/**
 * The list is open: the chosen item is filled with tint and carries the
 * check, and the item under the arrow keys is filled with paper-hover. The
 * story sits 16 px in from the edge, as a pill on a page does, because React
 * Aria keeps a popover 12 px away from the edge of the window.
 */
export const Open: Story = {
  decorators: [
    (Story) => (
      <div className={storyClasses.inset}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const trigger = triggerOf(canvasElement);
    await userEvent.click(trigger);
    const list = await screen.findByRole('listbox');
    const chosen = within(list).getByRole('option', { name: 'De încercat' });
    await expect(chosen).toHaveAttribute('aria-selected', 'true');
    await waitFor(() => expect(chosen).toHaveFocus());
    await expect(getComputedStyle(chosen).backgroundColor).toBe(colours.tint);
    await expect(getComputedStyle(chosen).fontWeight).toBe('500');
    await expect(chosen.querySelector('svg')).not.toBeNull();
    await expect(chosen.offsetHeight).toBe(44);
    const popover = list.parentElement as HTMLElement;
    await waitFor(() =>
      expect(
        popover.getBoundingClientRect().top -
          trigger.getBoundingClientRect().bottom,
      ).toBe(2),
    );
    await expect(popover.getBoundingClientRect().left).toBe(
      trigger.getBoundingClientRect().left,
    );
    await expect(getComputedStyle(trigger).backgroundColor).toBe(
      colours.paperPressed,
    );
    await userEvent.keyboard('{ArrowDown}');
    const next = within(list).getByRole('option', { name: 'Încercată' });
    await expect(next).toHaveFocus();
    await expect(next.querySelector('svg')).toBeNull();
    await waitFor(() =>
      expect(getComputedStyle(next).backgroundColor).toBe(colours.paperHover),
    );
  },
};

export const Choosing: Story = {
  play: async ({ canvasElement, args }) => {
    const trigger = triggerOf(canvasElement);
    await userEvent.click(trigger);
    const list = await screen.findByRole('listbox');
    await userEvent.click(
      within(list).getByRole('option', { name: 'Favorită' }),
    );
    await expect(args.onChange).toHaveBeenCalledWith('favourite');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    await expect(trigger).toHaveTextContent('Favorită');
  },
};

export const Disabled: Story = {
  args: { isDisabled: true, isLabelHidden: false },
  play: async ({ canvasElement }) => {
    const trigger = triggerOf(canvasElement);
    await expect(trigger).toBeDisabled();
    await expect(getComputedStyle(trigger).borderColor).toBe(colours.line);
    await expect(getComputedStyle(trigger).color).toBe(colours.offText);
    await expect(
      getComputedStyle(within(canvasElement).getByText('Stare')).color,
    ).toBe(colours.offText);
    await userEvent.click(trigger, { pointerEventsCheck: 0 });
    await expect(screen.queryByRole('listbox')).toBeNull();
  },
};

const boardClasses = {
  page: 'flex flex-col gap-10 p-4 desk:p-8',
  row: 'flex flex-col gap-3 desk:flex-row desk:gap-8',
  rowName: 'w-40 shrink-0 text-label text-grey uppercase desk:pt-3',
  cells: 'flex flex-col gap-6 desk:flex-row desk:gap-10',
  cell: 'flex flex-col gap-1 desk:w-72',
  cellName: 'text-small text-grey',
};

function BoardRow({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className={boardClasses.row}>
      <p className={boardClasses.rowName}>{name}</p>
      <div className={boardClasses.cells}>{children}</div>
    </div>
  );
}

function BoardCell({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className={boardClasses.cell}>
      <p className={boardClasses.cellName}>{name}</p>
      {children}
    </div>
  );
}

/**
 * Every state of the select, for the catalog page and the picture check: rows
 * are states, columns are with the label shown or only spoken. On a phone the
 * columns stack. The last row is a live select, because pointer over, keyboard
 * focus and the open list only show when a person uses it.
 */
const board: Story = {
  parameters: { controls: { disable: true } },
  render: (_args, { globals }) => {
    const sample = inLocale(samples, globals.locale);
    const name = inLocale(boardNames, globals.locale);
    const common = { label: sample.label, items: sample.statuses };
    return (
      <div className={boardClasses.page}>
        <BoardRow name={name.rest}>
          <BoardCell name={name.labelHidden}>
            <Select {...common} isLabelHidden value="to-try" />
          </BoardCell>
          <BoardCell name={name.labelShown}>
            <Select {...common} value="favourite" />
          </BoardCell>
        </BoardRow>
        <BoardRow name={name.notAvailable}>
          <BoardCell name={name.labelHidden}>
            <Select {...common} isLabelHidden value="tried" isDisabled />
          </BoardCell>
          <BoardCell name={name.labelShown}>
            <Select {...common} value="tried" isDisabled />
          </BoardCell>
        </BoardRow>
        <BoardRow name={name.longWords}>
          <BoardCell name={name.labelHidden}>
            <Select {...common} isLabelHidden value="needs-changes" />
          </BoardCell>
        </BoardRow>
        <BoardRow name={name.tryIt}>
          <BoardCell name={name.tryItHint}>
            <LiveSelect {...common} isLabelHidden value="to-try" />
          </BoardCell>
        </BoardRow>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('button')).toHaveLength(6);
  },
};

/** The board at the phone width. */
export const BoardPhone: Story = {
  ...board,
  globals: { viewport: { value: 'phone' } },
};

/** The board at the desktop width. */
export const BoardDesktop: Story = {
  ...board,
  globals: { viewport: { value: 'desktop' } },
};
