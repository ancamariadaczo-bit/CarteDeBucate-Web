import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { sampleFor } from '../storySamples';
import { ComboBox, type ComboBoxItem, type ComboBoxProps } from './ComboBox';

/**
 * Sample text for Storybook only; the app passes its own translated text. The
 * items are ingredients, as a recipe screen would suggest. Romanian comes
 * first and uses ă â î ș ț, so we can see the letters and that typing without
 * accents still finds them.
 */
const samples = {
  'ro-RO': {
    label: 'Ingredient',
    placeholder: 'Scrie un ingredient',
    emptyText: 'Niciun ingredient nu se potrivește',
    description: 'Scrie câteva litere ca să vezi sugestii.',
    errorMessage: 'Alege un ingredient din listă.',
    ingredients: [
      { id: 'onion', text: 'Ceapă' },
      { id: 'garlic', text: 'Usturoi' },
      { id: 'sour-cream', text: 'Smântână' },
      { id: 'polenta', text: 'Mămăligă' },
      { id: 'carrot', text: 'Morcov' },
      { id: 'bell-pepper', text: 'Ardei gras' },
      { id: 'celery', text: 'Țelină' },
      { id: 'dill', text: 'Mărar' },
      { id: 'parsley', text: 'Pătrunjel' },
    ],
  },
  'en-US': {
    label: 'Ingredient',
    placeholder: 'Type an ingredient',
    emptyText: 'No ingredient matches',
    description: 'Type a few letters to see suggestions.',
    errorMessage: 'Choose an ingredient from the list.',
    ingredients: [
      { id: 'onion', text: 'Onion' },
      { id: 'garlic', text: 'Garlic' },
      { id: 'sour-cream', text: 'Sour cream' },
      { id: 'polenta', text: 'Polenta' },
      { id: 'carrot', text: 'Carrot' },
      { id: 'bell-pepper', text: 'Bell pepper' },
      { id: 'celery', text: 'Celery' },
      { id: 'dill', text: 'Dill' },
      { id: 'parsley', text: 'Parsley' },
    ],
  },
} satisfies Record<
  string,
  {
    label: string;
    placeholder: string;
    emptyText: string;
    description: string;
    errorMessage: string;
    ingredients: ComboBoxItem[];
  }
>;

const ro = samples['ro-RO'];

/** The names of the board's cells, in both languages. */
const boardNames = {
  'ro-RO': {
    empty: 'Gol',
    chosen: 'Ales',
    description: 'Cu ajutor',
    mistake: 'Greșeală',
    notAvailable: 'Indisponibil',
    tryIt: 'Încearcă: scrie „ma”, apasă săgețile și Enter, sau săgeata.',
  },
  'en-US': {
    empty: 'Empty',
    chosen: 'Chosen',
    description: 'With help',
    mistake: 'Mistake',
    notAvailable: 'Not available',
    tryIt: 'Try it: type "er", press the arrows and Enter, or the chevron.',
  },
};

/** Colours as the browser reports them, for the look checks below. */
const colours = {
  ink: 'rgb(17, 17, 17)',
  grey: 'rgb(90, 90, 90)',
  red: 'rgb(179, 38, 30)',
  off: 'rgb(242, 242, 242)',
  offText: 'rgb(138, 138, 138)',
  line: 'rgb(222, 222, 222)',
  paperHover: 'rgb(243, 243, 243)',
  tint: 'rgb(237, 237, 237)',
};

/**
 * Holds the chosen id, as a screen does, so a story can be tried: ComboBox
 * shows the value it is given and only reports a new choice.
 */
function LiveComboBox({ value = null, onChange, ...props }: ComboBoxProps) {
  const [chosen, setChosen] = useState(value);
  return (
    <ComboBox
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
  title: 'Blocks/ComboBox',
  component: ComboBox,
  args: {
    label: ro.label,
    items: ro.ingredients,
    emptyText: ro.emptyText,
    placeholder: ro.placeholder,
    value: null,
    onChange: fn(),
  },
  tags: ['!dev'],
  render: (args, context) => {
    const sample = sampleFor(samples, context);
    return (
      <LiveComboBox
        {...args}
        label={sample.label}
        items={sample.ingredients}
        emptyText={sample.emptyText}
        placeholder={sample.placeholder}
      />
    );
  },
} satisfies Meta<typeof ComboBox>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * React Aria keeps a popover 12 px away from the edge of the window, so the
 * stories with an open list sit 16 px in, as a field on a page does.
 */
const storyClasses = { inset: 'p-4 w-96' };

function Inset({ children }: { children: ReactNode }) {
  return <div className={storyClasses.inset}>{children}</div>;
}

const withInset: Story['decorators'] = [
  (Story) => (
    <Inset>
      <Story />
    </Inset>
  ),
];

function inputOf(canvasElement: HTMLElement) {
  return within(canvasElement).getByRole('combobox');
}

/** The box with its edge: the group around the input and the chevron. */
function boxOf(input: HTMLElement) {
  return input.parentElement as HTMLElement;
}

function chevronOf(canvasElement: HTMLElement) {
  return within(canvasElement).getByRole('button');
}

/** At rest: a TextField with a 44 chevron button inside its right end. */
export const Empty: Story = {
  decorators: withInset,
  play: async ({ canvasElement }) => {
    const input = inputOf(canvasElement);
    const box = boxOf(input);
    await expect(input).toHaveAccessibleName(ro.label);
    await expect(input).toHaveValue('');
    await expect(box.getBoundingClientRect().height).toBe(48);
    await expect(getComputedStyle(box).borderTopWidth).toBe('1px');
    await expect(getComputedStyle(box).borderTopColor).toBe(colours.ink);
    await expect(getComputedStyle(box).paddingLeft).toBe('14px');
    const chevron = chevronOf(canvasElement);
    await expect(chevron.getBoundingClientRect().width).toBe(44);
    await expect(chevron.getBoundingClientRect().height).toBe(44);
    await expect(screen.queryByRole('listbox')).toBeNull();
  },
};

/** A chosen item shows its words in the box. */
export const Chosen: Story = {
  args: { value: 'sour-cream' },
  play: async ({ canvasElement }) => {
    await expect(inputOf(canvasElement)).toHaveValue('Smântână');
  },
};

/** In use: the edge grows to 2 px and the text stays where it was. */
export const InUse: Story = {
  args: { value: 'sour-cream' },
  play: async ({ canvasElement }) => {
    const input = inputOf(canvasElement);
    const box = boxOf(input);
    const left = input.getBoundingClientRect().left;
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await waitFor(() =>
      expect(getComputedStyle(box).borderTopWidth).toBe('2px'),
    );
    await expect(getComputedStyle(box).paddingLeft).toBe('13px');
    await expect(input.getBoundingClientRect().left).toBe(left);
  },
};

/**
 * Typing filters the list, ignoring accents, and writes the matching letters
 * in medium weight. The list opens 6 below the box and is as wide as it.
 * React Aria places the list on a whole pixel while the label above can put
 * the box on a fraction of one, so the gap is rounded before it is checked.
 */
export const Typing: Story = {
  decorators: withInset,
  play: async ({ canvasElement }) => {
    const input = inputOf(canvasElement);
    await userEvent.type(input, 'ma');
    const list = await screen.findByRole('listbox');
    const names = within(list)
      .getAllByRole('option')
      .map((option) => option.textContent);
    await expect(names).toEqual(['Smântână', 'Mămăligă', 'Mărar']);
    const polenta = within(list).getByRole('option', { name: 'Mămăligă' });
    const marked = within(polenta).getByText('Mă');
    await expect(getComputedStyle(marked).fontWeight).toBe('500');
    await expect(getComputedStyle(polenta).fontWeight).toBe('400');
    await expect(polenta.offsetHeight).toBe(44);
    const box = boxOf(input);
    const popover = list.parentElement as HTMLElement;
    await waitFor(() =>
      expect(
        Math.round(
          popover.getBoundingClientRect().top -
            box.getBoundingClientRect().bottom,
        ),
      ).toBe(6),
    );
    await expect(popover.getBoundingClientRect().width).toBe(
      box.getBoundingClientRect().width,
    );
    await userEvent.keyboard('{ArrowDown}');
    const first = within(list).getByRole('option', { name: 'Smântână' });
    await waitFor(() =>
      expect(getComputedStyle(first).backgroundColor).toBe(colours.paperHover),
    );
  },
};

/** The chevron opens the whole list, with the chosen item tinted and ticked. */
export const WholeList: Story = {
  args: { value: 'garlic' },
  decorators: withInset,
  play: async ({ canvasElement }) => {
    await userEvent.click(chevronOf(canvasElement));
    const list = await screen.findByRole('listbox');
    await expect(within(list).getAllByRole('option')).toHaveLength(9);
    const chosen = within(list).getByRole('option', { name: 'Usturoi' });
    await expect(chosen).toHaveAttribute('aria-selected', 'true');
    await expect(getComputedStyle(chosen).backgroundColor).toBe(colours.tint);
    await expect(getComputedStyle(chosen).fontWeight).toBe('500');
    await expect(chosen.querySelector('svg')).not.toBeNull();
    const other = within(list).getByRole('option', { name: 'Ceapă' });
    await expect(other.querySelector('.font-medium')).toBeNull();
  },
};

/** Nothing matches: the list stays open with one grey line that says so. */
export const NothingMatches: Story = {
  decorators: withInset,
  play: async ({ canvasElement }) => {
    await userEvent.type(inputOf(canvasElement), 'xyz');
    const list = await screen.findByRole('listbox');
    const rows = within(list).getAllByRole('option');
    await expect(rows.map((row) => row.textContent)).toEqual([ro.emptyText]);
    const line = within(list).getByText(ro.emptyText);
    await expect(getComputedStyle(line).color).toBe(colours.grey);
    await expect(line.offsetHeight).toBe(44);
  },
};

/** Choosing an item puts its words in the box, reports its id and closes. */
export const Choosing: Story = {
  decorators: withInset,
  play: async ({ canvasElement, args }) => {
    const input = inputOf(canvasElement);
    await userEvent.type(input, 'cea');
    const list = await screen.findByRole('listbox');
    await userEvent.click(within(list).getByRole('option', { name: 'Ceapă' }));
    await expect(args.onChange).toHaveBeenCalledWith('onion');
    await expect(input).toHaveValue('Ceapă');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  },
};

export const WithDescription: Story = {
  args: { description: ro.description },
  play: async ({ canvasElement }) => {
    const input = inputOf(canvasElement);
    await expect(input).toHaveAccessibleDescription(ro.description);
    await expect(
      getComputedStyle(within(canvasElement).getByText(ro.description)).color,
    ).toBe(colours.grey);
  },
};

/** A mistake: 2 px red edge, and the message replaces the help text. */
export const Mistake: Story = {
  args: { description: ro.description, errorMessage: ro.errorMessage },
  play: async ({ canvasElement }) => {
    const input = inputOf(canvasElement);
    const box = boxOf(input);
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(ro.errorMessage);
    await expect(within(canvasElement).queryByText(ro.description)).toBeNull();
    await expect(getComputedStyle(box).borderTopWidth).toBe('2px');
    await expect(getComputedStyle(box).borderTopColor).toBe(colours.red);
  },
};

export const Disabled: Story = {
  args: { value: 'onion', isDisabled: true },
  play: async ({ canvasElement }) => {
    const input = inputOf(canvasElement);
    const box = boxOf(input);
    await expect(input).toBeDisabled();
    await expect(chevronOf(canvasElement)).toBeDisabled();
    await expect(getComputedStyle(box).backgroundColor).toBe(colours.off);
    await expect(getComputedStyle(box).borderTopColor).toBe(colours.line);
    await expect(getComputedStyle(input).color).toBe(colours.offText);
    await expect(
      getComputedStyle(within(canvasElement).getByText(ro.label)).color,
    ).toBe(colours.offText);
  },
};

const boardClasses = {
  board: 'grid gap-8 p-4 desk:grid-cols-2 desk:p-8',
  cell: 'flex flex-col gap-2',
  name: 'text-small text-grey',
};

/**
 * Every state side by side, for the catalog page and the picture check. The
 * last cell is live, because typing, the open list and nothing matching only
 * show when a person uses it.
 */
const board: Story = {
  parameters: { controls: { disable: true } },
  render: (_args, context) => {
    const sample = sampleFor(samples, context);
    const name = sampleFor(boardNames, context);
    const field = {
      label: sample.label,
      items: sample.ingredients,
      emptyText: sample.emptyText,
      placeholder: sample.placeholder,
    };
    const cells: { name: string; props: Partial<ComboBoxProps> }[] = [
      { name: name.empty, props: {} },
      { name: name.chosen, props: { value: 'garlic' } },
      { name: name.description, props: { description: sample.description } },
      {
        name: name.mistake,
        props: { value: null, errorMessage: sample.errorMessage },
      },
      { name: name.notAvailable, props: { value: 'onion', isDisabled: true } },
      { name: name.tryIt, props: {} },
    ];
    return (
      <div className={boardClasses.board}>
        {cells.map((cell) => (
          <div key={cell.name} className={boardClasses.cell}>
            <span className={boardClasses.name}>{cell.name}</span>
            <LiveComboBox {...field} {...cell.props} />
          </div>
        ))}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('combobox')).toHaveLength(
      6,
    );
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
