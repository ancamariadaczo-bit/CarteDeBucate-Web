import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { sampleFor } from '../storySamples';
import { ToggleGroup, type ToggleGroupProps } from './ToggleGroup';

/**
 * Sample text for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see the
 * letters and how wide a segment grows. The board's row and column names sit
 * here too.
 */
const samples = {
  'ro-RO': {
    choices: {
      language: {
        label: 'Limba aplicației',
        first: 'Română',
        second: 'English',
      },
      units: { label: 'Unități de măsură', first: 'Grame', second: 'Căni' },
      long: {
        label: 'Cum se măsoară ingredientele',
        first: 'Grame și mililitri',
        second: 'Căni și linguri',
      },
    },
    board: {
      rest: 'În repaus',
      notAvailable: 'Indisponibil',
      longWords: 'Cuvinte lungi',
      tryIt: 'Încearcă',
      firstChosen: 'Prima aleasă',
      secondChosen: 'A doua aleasă',
      tryItHint:
        'Treci cu mouse-ul peste ea, apasă Tab, apoi săgețile și Spațiu.',
    },
  },
  'en-US': {
    choices: {
      language: { label: 'App language', first: 'Română', second: 'English' },
      units: { label: 'Units of measure', first: 'Grams', second: 'Cups' },
      long: {
        label: 'How ingredients are measured',
        first: 'Grams and millilitres',
        second: 'Cups and spoons',
      },
    },
    board: {
      rest: 'At rest',
      notAvailable: 'Not available',
      longWords: 'Long words',
      tryIt: 'Try it',
      firstChosen: 'First chosen',
      secondChosen: 'Second chosen',
      tryItHint: 'Point at it, press Tab, then the arrow keys and Space.',
    },
  },
};

type Choice = keyof (typeof samples)['ro-RO']['choices'];

/** The label and the two items of a sample choice, in the story's language. */
function sampleProps(name: Choice, context: Parameters<typeof sampleFor>[1]) {
  const { label, first, second } = sampleFor(samples, context).choices[name];
  return {
    label,
    items: [
      { id: 'first', text: first },
      { id: 'second', text: second },
    ],
  };
}

/** Colours as the browser reports them, for the look checks below. */
const colours = {
  ink: 'rgb(17, 17, 17)',
  paper: 'rgb(255, 255, 255)',
  paperHover: 'rgb(243, 243, 243)',
  paperPressed: 'rgb(228, 228, 228)',
  transparent: 'rgba(0, 0, 0, 0)',
  line: 'rgb(222, 222, 222)',
  offText: 'rgb(138, 138, 138)',
};

/** A toggle group that keeps its own choice, so a person can try it. */
function LiveToggleGroup(props: Omit<ToggleGroupProps, 'selectedKey'>) {
  const [selectedKey, setSelectedKey] = useState('first');
  return (
    <ToggleGroup
      {...props}
      selectedKey={selectedKey}
      onSelectionChange={(id) => {
        setSelectedKey(id);
        props.onSelectionChange(id);
      }}
    />
  );
}

const meta = {
  title: 'Blocks/ToggleGroup',
  component: ToggleGroup,
  args: {
    ...sampleProps('language', { globals: {} }),
    selectedKey: 'first',
    onSelectionChange: fn(),
  },
  tags: ['!dev'],
} satisfies Meta<typeof ToggleGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

function textStory(
  text: Choice,
  args: Partial<Pick<ToggleGroupProps, 'selectedKey' | 'isDisabled'>>,
): Story {
  return {
    args,
    render: (storyArgs, { globals }) => (
      <ToggleGroup {...storyArgs} {...sampleProps(text, { globals })} />
    ),
  };
}

export const FirstChosen: Story = {
  ...textStory('language', {}),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('radiogroup', { name: 'Limba aplicației' });
    const first = canvas.getByRole('radio', { name: 'Română' });
    const second = canvas.getByRole('radio', { name: 'English' });
    await expect(first).toBeChecked();
    await expect(second).not.toBeChecked();
    await expect(group.getBoundingClientRect().height).toBe(46);
    await expect(first.getBoundingClientRect().height).toBe(38);
    await expect(getComputedStyle(first).backgroundColor).toBe(colours.ink);
    await expect(getComputedStyle(first).color).toBe(colours.paper);
    await expect(getComputedStyle(second).backgroundColor).toBe(
      colours.transparent,
    );
    await expect(getComputedStyle(second).transitionDuration).toBe('0.12s');
    await userEvent.click(second);
    await expect(args.onSelectionChange).toHaveBeenCalledWith('second');
  },
};

export const SecondChosen: Story = {
  ...textStory('units', { selectedKey: 'second' }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('radio', { name: 'Căni' })).toBeChecked();
    await expect(
      canvas.getByRole('radio', { name: 'Grame' }),
    ).not.toBeChecked();
  },
};

/** Pointer over the side not chosen turns it light grey; the chosen side stays ink. */
export const PointerOver: Story = {
  ...textStory('language', {}),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('radio', { name: 'Română' });
    const second = canvas.getByRole('radio', { name: 'English' });
    await userEvent.hover(second);
    await waitFor(() =>
      expect(getComputedStyle(second).backgroundColor).toBe(colours.paperHover),
    );
    await userEvent.hover(first);
    await waitFor(() =>
      expect(getComputedStyle(first).backgroundColor).toBe(colours.ink),
    );
  },
};

/** While held down, the side not chosen turns the pressed grey of the outline button. */
export const Pressed: Story = {
  ...textStory('language', {}),
  play: async ({ canvasElement }) => {
    const second = within(canvasElement).getByRole('radio', {
      name: 'English',
    });
    await userEvent.pointer({ keys: '[MouseLeft>]', target: second });
    await waitFor(() =>
      expect(getComputedStyle(second).backgroundColor).toBe(
        colours.paperPressed,
      ),
    );
    await userEvent.pointer({ keys: '[/MouseLeft]', target: second });
  },
};

export const Focused: Story = {
  ...textStory('language', {}),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('radio', { name: 'Română' });
    const second = canvas.getByRole('radio', { name: 'English' });
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await expect(getComputedStyle(first).outlineWidth).toBe('2px');
    await expect(getComputedStyle(first).outlineColor).toBe(colours.ink);
    await userEvent.keyboard('{ArrowRight}');
    await expect(second).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(args.onSelectionChange).toHaveBeenCalledWith('second');
  },
};

export const Disabled: Story = {
  ...textStory('units', { isDisabled: true }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('radiogroup');
    const first = canvas.getByRole('radio', { name: 'Grame' });
    const second = canvas.getByRole('radio', { name: 'Căni' });
    await expect(getComputedStyle(group).borderColor).toBe(colours.line);
    await expect(getComputedStyle(second).color).toBe(colours.offText);
    await userEvent.click(second, { pointerEventsCheck: 0 });
    await expect(args.onSelectionChange).not.toHaveBeenCalled();
    await expect(getComputedStyle(second).backgroundColor).toBe(
      colours.transparent,
    );
    /** On and not available keeps the on shape, with the fill in grey. */
    await expect(getComputedStyle(first).backgroundColor).toBe(colours.offText);
    await expect(getComputedStyle(first).color).toBe(colours.paper);
  },
};

const boardClasses = {
  page: 'flex flex-col gap-10 p-4 desk:p-8',
  row: 'flex flex-col gap-3 desk:flex-row desk:gap-8',
  rowName: 'w-40 shrink-0 text-label text-grey uppercase desk:pt-3',
  cells: 'flex flex-col gap-6 desk:flex-row desk:gap-10',
  cell: 'flex flex-col items-start gap-1 desk:w-96',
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

/** The board shows still states, so a press there changes nothing. */
const ignoreChoice = () => undefined;

/**
 * Every state of the two-way choice, for the catalog page and the picture
 * check: rows are states, columns are which side is chosen. On a phone the
 * columns stack. The last row keeps its own choice, because pointer over and
 * keyboard focus only show when a person points at it or tabs to it.
 */
const board: Story = {
  parameters: { controls: { disable: true } },
  render: (_args, { globals }) => {
    const names = sampleFor(samples, { globals }).board;
    const name = (key: keyof typeof names) => names[key];
    const props = (text: Choice) => ({
      ...sampleProps(text, { globals }),
      onSelectionChange: ignoreChoice,
    });
    return (
      <div className={boardClasses.page}>
        <BoardRow name={name('rest')}>
          <BoardCell name={name('firstChosen')}>
            <ToggleGroup {...props('language')} selectedKey="first" />
          </BoardCell>
          <BoardCell name={name('secondChosen')}>
            <ToggleGroup {...props('language')} selectedKey="second" />
          </BoardCell>
        </BoardRow>
        <BoardRow name={name('notAvailable')}>
          <BoardCell name={name('firstChosen')}>
            <ToggleGroup {...props('units')} selectedKey="first" isDisabled />
          </BoardCell>
          <BoardCell name={name('secondChosen')}>
            <ToggleGroup {...props('units')} selectedKey="second" isDisabled />
          </BoardCell>
        </BoardRow>
        <BoardRow name={name('longWords')}>
          <BoardCell name={name('firstChosen')}>
            <ToggleGroup {...props('long')} selectedKey="first" />
          </BoardCell>
        </BoardRow>
        <BoardRow name={name('tryIt')}>
          <BoardCell name={name('tryItHint')}>
            <LiveToggleGroup {...props('units')} />
          </BoardCell>
        </BoardRow>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const groups = within(canvasElement).getAllByRole('radiogroup');
    await expect(groups).toHaveLength(6);
    for (const group of groups) {
      await expect(group.getBoundingClientRect().height).toBe(46);
    }
  },
};

/** The board at the phone width, where the long words must still fit. */
export const BoardPhone: Story = {
  ...board,
  globals: { viewport: { value: 'phone' } },
  play: async (context) => {
    await board.play?.(context);
    const groups = within(context.canvasElement).getAllByRole('radiogroup');
    for (const group of groups) {
      await expect(group.getBoundingClientRect().right).toBeLessThanOrEqual(
        context.canvasElement.getBoundingClientRect().right,
      );
    }
  },
};

/** The board at the desktop width. */
export const BoardDesktop: Story = {
  ...board,
  globals: { viewport: { value: 'desktop' } },
};
