import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Checkbox, type CheckboxProps } from '..';

/**
 * Sample ingredients for Storybook only; the app passes its own translated
 * text. Romanian comes first and uses ă â î ș ț, and the last one is long, so
 * we can see how a label wraps beside the tick.
 */
const samples = {
  flour: { ro: '500 g făină albă', en: '500 g plain flour' },
  eggs: { ro: '3 ouă de țară', en: '3 free-range eggs' },
  cheese: {
    ro: 'brânză sărată de burduf, rasă mărunt, cât încape într-o cană mare',
    en: 'salty sheep cheese, finely grated, as much as fits in a large cup',
  },
};

type Sample = keyof typeof samples;

function sample(name: Sample, locale: unknown) {
  return samples[name][locale === 'en-US' ? 'en' : 'ro'];
}

/** Colours as the browser reports them, for the look checks below. */
const colours = {
  ink: 'rgb(17, 17, 17)',
  paper: 'rgb(255, 255, 255)',
  tint: 'rgb(237, 237, 237)',
  line: 'rgb(222, 222, 222)',
  off: 'rgb(242, 242, 242)',
  offText: 'rgb(138, 138, 138)',
};

function parts(canvasElement: HTMLElement) {
  const checkbox = within(canvasElement).getByRole('checkbox');
  const label = checkbox.closest('label');
  const circle = canvasElement.querySelector('circle');
  const check = canvasElement.querySelector('path');
  if (!label || !circle || !check) {
    throw new Error('The tick is missing its label, circle or check.');
  }
  return { checkbox, label, circle, check };
}

const meta = {
  title: 'Blocks/Checkbox',
  tags: ['!dev'],
  component: Checkbox,
  parameters: { layout: 'padded' },
  args: { onChange: fn() },
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

function textStory(
  text: Sample,
  args: Omit<CheckboxProps, 'children' | 'onChange'> = {},
): Story {
  return {
    args: { ...args, children: samples[text].ro },
    render: (storyArgs, { globals }) => (
      <Checkbox {...storyArgs}>{sample(text, globals.locale)}</Checkbox>
    ),
  };
}

export const Rest: Story = {
  ...textStory('flour'),
  play: async ({ canvasElement, args }) => {
    const { checkbox, label, circle, check } = parts(canvasElement);
    await expect(checkbox).not.toBeChecked();
    await expect(getComputedStyle(circle).fill).toBe(colours.paper);
    await expect(getComputedStyle(circle).stroke).toBe(colours.ink);
    await expect(getComputedStyle(check).display).toBe('none');
    await expect(label.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44,
    );
    await userEvent.click(label);
    await expect(checkbox).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledWith(true);
  },
};

export const PointerOver: Story = {
  ...textStory('flour'),
  play: async ({ canvasElement }) => {
    const { label, circle } = parts(canvasElement);
    await userEvent.hover(label);
    await waitFor(() =>
      expect(getComputedStyle(circle).fill).toBe(colours.tint),
    );
  },
};

export const Selected: Story = {
  ...textStory('eggs', { defaultSelected: true }),
  play: async ({ canvasElement }) => {
    const { checkbox, circle, check } = parts(canvasElement);
    await expect(checkbox).toBeChecked();
    await expect(getComputedStyle(circle).fill).toBe(colours.ink);
    await expect(getComputedStyle(check).display).toBe('block');
    await expect(getComputedStyle(check).stroke).toBe(colours.paper);
  },
};

/** The pointer over a ticked box keeps it black, so the check stays readable. */
export const SelectedPointerOver: Story = {
  ...textStory('eggs', { defaultSelected: true }),
  play: async ({ canvasElement }) => {
    const { label, circle } = parts(canvasElement);
    await userEvent.hover(label);
    await waitFor(() =>
      expect(getComputedStyle(circle).fill).toBe(colours.ink),
    );
  },
};

export const Focused: Story = {
  ...textStory('flour'),
  play: async ({ canvasElement }) => {
    const { checkbox, circle } = parts(canvasElement);
    await userEvent.tab();
    await expect(checkbox).toHaveFocus();
    const ring = circle.closest('span');
    if (!ring) throw new Error('The tick has no ring wrapper.');
    await expect(getComputedStyle(ring).outlineWidth).toBe('2px');
    await expect(getComputedStyle(ring).outlineColor).toBe(colours.ink);
    await userEvent.keyboard(' ');
    await expect(checkbox).toBeChecked();
  },
};

export const Disabled: Story = {
  ...textStory('flour', { isDisabled: true }),
  play: async ({ canvasElement, args }) => {
    const { checkbox, label, circle } = parts(canvasElement);
    await expect(getComputedStyle(circle).fill).toBe(colours.off);
    await expect(getComputedStyle(circle).stroke).toBe(colours.line);
    await userEvent.click(label, { pointerEventsCheck: 0 });
    await expect(checkbox).not.toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const SelectedDisabled: Story = {
  ...textStory('eggs', { defaultSelected: true, isDisabled: true }),
  play: async ({ canvasElement, args }) => {
    const { checkbox, label, circle, check } = parts(canvasElement);
    await expect(getComputedStyle(circle).fill).toBe(colours.offText);
    await expect(getComputedStyle(circle).stroke).toBe(colours.offText);
    await expect(getComputedStyle(check).display).toBe('block');
    await expect(getComputedStyle(check).stroke).toBe(colours.paper);
    await expect(getComputedStyle(label).color).toBe(colours.offText);
    await userEvent.click(label, { pointerEventsCheck: 0 });
    await expect(checkbox).toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const LongLabel: Story = textStory('cheese');

const boardClasses = {
  board: 'flex flex-col gap-6 p-4 desk:p-8',
  column: 'flex flex-col',
};

/** Every state side by side, for the picture check. */
const board: Story = {
  args: Rest.args,
  render: (_args, { globals }) => (
    <div className={boardClasses.board}>
      <div className={boardClasses.column}>
        <Checkbox>{sample('flour', globals.locale)}</Checkbox>
        <Checkbox defaultSelected>{sample('eggs', globals.locale)}</Checkbox>
        <Checkbox isDisabled>{sample('flour', globals.locale)}</Checkbox>
        <Checkbox defaultSelected isDisabled>
          {sample('eggs', globals.locale)}
        </Checkbox>
        <Checkbox>{sample('cheese', globals.locale)}</Checkbox>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(5);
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
