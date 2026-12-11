import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { sampleFor } from '../storySamples';
import { NumberField, type NumberFieldProps } from './NumberField';

type Words = {
  servings: string;
  fewer: string;
  more: string;
  help: string;
};

/**
 * Sample text for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț, so we can see the letters and how
 * the help line wraps.
 */
const samples: Record<'ro-RO' | 'en-US', Words> = {
  'ro-RO': {
    servings: 'Porții',
    fewer: 'Mai puține',
    more: 'Mai multe',
    help: 'Cantitățile ingredientelor se schimbă odată cu numărul de porții.',
  },
  'en-US': {
    servings: 'Servings',
    fewer: 'Fewer',
    more: 'More',
    help: 'The ingredient amounts change with the number of servings.',
  },
};

const romanian = samples['ro-RO'];

/** Colours and sizes as the browser reports them, for the look checks below. */
const looks = {
  ink: 'rgb(17, 17, 17)',
  line: 'rgb(222, 222, 222)',
  paperHover: 'rgb(243, 243, 243)',
  offText: 'rgb(138, 138, 138)',
};

type StepperProps = Omit<
  NumberFieldProps,
  'label' | 'decrementLabel' | 'incrementLabel' | 'description'
> & { words: Words; withHelp?: boolean };

/**
 * The block only shows the value it is given, as a screen would, so the
 * stories keep it in state to let the buttons and typing change it.
 */
function Stepper({ words, withHelp, value, onChange, ...props }: StepperProps) {
  const [current, setCurrent] = useState(value);
  return (
    <NumberField
      {...props}
      label={words.servings}
      decrementLabel={words.fewer}
      incrementLabel={words.more}
      description={withHelp ? words.help : undefined}
      value={current}
      onChange={(next) => {
        setCurrent(next);
        onChange?.(next);
      }}
    />
  );
}

/** The stories stay out of the sidebar but still run as tests on every change. */
const meta = {
  title: 'Blocks/NumberField',
  component: NumberField,
  args: {
    label: romanian.servings,
    decrementLabel: romanian.fewer,
    incrementLabel: romanian.more,
    value: 4,
    minValue: 1,
    maxValue: 20,
    onChange: fn(),
  },
  render: (
    { value, minValue, maxValue, step, onChange, description },
    context,
  ) => (
    <Stepper
      value={value}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      onChange={onChange}
      withHelp={description !== undefined}
      words={sampleFor(samples, context)}
    />
  ),
  tags: ['!dev'],
} satisfies Meta<typeof NumberField>;

export default meta;

type Story = StoryObj<typeof meta>;

function parts(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  return {
    value: canvas.getByRole('textbox'),
    minus: canvas.getByRole('button', {
      name: `${romanian.fewer} ${romanian.servings}`,
    }),
    plus: canvas.getByRole('button', {
      name: `${romanian.more} ${romanian.servings}`,
    }),
  };
}

export const Rest: Story = {
  play: async ({ canvasElement, args }) => {
    const { value, minus, plus } = parts(canvasElement);
    await expect(value).toHaveValue('4');
    await expect(value.getBoundingClientRect().width).toBe(44);
    await expect(getComputedStyle(value).fontSize).toBe('23px');
    await expect(getComputedStyle(value).borderTopWidth).toBe('0px');
    await expect(minus.getBoundingClientRect().width).toBe(46);
    await userEvent.click(plus);
    await expect(args.onChange).toHaveBeenLastCalledWith(5);
    await expect(value).toHaveValue('5');
    await userEvent.click(minus);
    await userEvent.click(minus);
    await expect(args.onChange).toHaveBeenLastCalledWith(3);
    await expect(value).toHaveValue('3');
  },
};

export const WithHelp: Story = {
  args: { description: romanian.help },
};

/** At the smallest value the minus button turns off. */
export const AtMinimum: Story = {
  args: { value: 1 },
  play: async ({ canvasElement, args }) => {
    const { minus, plus } = parts(canvasElement);
    await expect(minus).toBeDisabled();
    await expect(getComputedStyle(minus).borderTopColor).toBe(looks.line);
    await expect(getComputedStyle(minus).color).toBe(looks.offText);
    await expect(plus).toBeEnabled();
    await userEvent.click(minus);
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** At the largest value the plus button turns off. */
export const AtMaximum: Story = {
  args: { value: 20 },
  play: async ({ canvasElement }) => {
    const { minus, plus } = parts(canvasElement);
    await expect(plus).toBeDisabled();
    await expect(minus).toBeEnabled();
  },
};

/** Under the pointer the value gets a light fill, so it reads as clickable. */
export const ValuePointerOver: Story = {
  play: async ({ canvasElement }) => {
    const { value } = parts(canvasElement);
    await userEvent.hover(value);
    await waitFor(() =>
      expect(getComputedStyle(value).backgroundColor).toBe(looks.paperHover),
    );
  },
};

/** Typing into the value shows the field's 2 px edge, and the box keeps its size. */
export const InUse: Story = {
  play: async ({ canvasElement }) => {
    const { value } = parts(canvasElement);
    await userEvent.tab();
    await expect(value).toHaveFocus();
    await waitFor(() =>
      expect(getComputedStyle(value).borderTopWidth).toBe('2px'),
    );
    await expect(getComputedStyle(value).borderTopColor).toBe(looks.ink);
    await expect(value.getBoundingClientRect().width).toBe(44);
    await expect(getComputedStyle(value).outlineStyle).toBe('none');
  },
};

/** A typed number counts once the value is left, kept within the limits. */
export const Typed: Story = {
  play: async ({ canvasElement, args }) => {
    const { value } = parts(canvasElement);
    await userEvent.tripleClick(value);
    await userEvent.keyboard('12');
    await userEvent.tab();
    await expect(args.onChange).toHaveBeenLastCalledWith(12);
    await userEvent.tripleClick(value);
    await userEvent.keyboard('99');
    await userEvent.tab();
    await expect(args.onChange).toHaveBeenLastCalledWith(20);
    await expect(value).toHaveValue('20');
  },
};

const boardClasses = {
  board: 'grid gap-8 p-4 desk:grid-cols-2 desk:p-8',
};

/** Every state side by side, for the picture check. */
const board: Story = {
  render: (_args, context) => {
    const limits = {
      minValue: 1,
      maxValue: 20,
      words: sampleFor(samples, context),
    };
    return (
      <div className={boardClasses.board}>
        <Stepper {...limits} value={4} />
        <Stepper {...limits} value={4} withHelp />
        <Stepper {...limits} value={1} />
        <Stepper {...limits} value={20} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('textbox')).toHaveLength(4);
    await expect(canvas.getAllByRole('button')).toHaveLength(8);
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
