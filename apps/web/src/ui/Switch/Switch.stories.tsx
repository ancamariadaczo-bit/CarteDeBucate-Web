import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Switch, type SwitchProps } from './Switch';

/**
 * Sample text for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see the
 * letters and how the label wraps.
 */
const samples = {
  screen: {
    ro: 'Păstrează ecranul aprins în timp ce gătești',
    en: 'Keep the screen on while cooking',
  },
  photos: {
    ro: 'Arată fotografiile în lista de rețete',
    en: 'Show photos in the recipe list',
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
  paperHover: 'rgb(243, 243, 243)',
  off: 'rgb(242, 242, 242)',
  line: 'rgb(222, 222, 222)',
  offText: 'rgb(138, 138, 138)',
};

/** The track is the drawn part of the switch, hidden from screen readers. */
function trackOf(canvasElement: HTMLElement) {
  const track = canvasElement.querySelector('label > span[aria-hidden="true"]');
  if (!(track instanceof HTMLElement)) throw new Error('No switch track.');
  return track;
}

const meta = {
  title: 'Blocks/Switch',
  component: Switch,
  args: { onChange: fn() },
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

function textStory(
  text: Sample,
  args: Omit<SwitchProps, 'children' | 'onChange'>,
): Story {
  return {
    args: { ...args, children: samples[text].ro },
    render: (storyArgs, { globals }) => (
      <Switch {...storyArgs}>{sample(text, globals.locale)}</Switch>
    ),
  };
}

export const Off: Story = {
  ...textStory('screen', {}),
  play: async ({ canvasElement, args }) => {
    const control = within(canvasElement).getByRole('switch');
    const track = trackOf(canvasElement);
    await expect(control).not.toBeChecked();
    await expect(track.getBoundingClientRect().width).toBe(60);
    await expect(track.getBoundingClientRect().height).toBe(34);
    const row = control.closest('label') ?? control;
    await expect(row.getBoundingClientRect().height).toBe(44);
    await expect(getComputedStyle(track).backgroundColor).toBe(colours.paper);
    const knob = track.firstElementChild as HTMLElement;
    await expect(getComputedStyle(knob).transitionProperty).toContain(
      'transform',
    );
    await expect(getComputedStyle(knob).transitionDuration).toBe('0.12s');
    await userEvent.click(control);
    await expect(control).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledWith(true);
    await waitFor(() =>
      expect(
        track.getBoundingClientRect().right -
          knob.getBoundingClientRect().right,
      ).toBe(4),
    );
  },
};

export const On: Story = {
  ...textStory('screen', { isSelected: true }),
  play: async ({ canvasElement }) => {
    const track = trackOf(canvasElement);
    const knob = track.firstElementChild as HTMLElement;
    await expect(within(canvasElement).getByRole('switch')).toBeChecked();
    await waitFor(() =>
      expect(getComputedStyle(track).backgroundColor).toBe(colours.ink),
    );
    await expect(getComputedStyle(knob).backgroundColor).toBe(colours.paper);
    await waitFor(() =>
      expect(
        track.getBoundingClientRect().right -
          knob.getBoundingClientRect().right,
      ).toBe(4),
    );
  },
};

export const PointerOver: Story = {
  ...textStory('screen', {}),
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByText(samples.screen.ro));
    await waitFor(() =>
      expect(getComputedStyle(trackOf(canvasElement)).backgroundColor).toBe(
        colours.paperHover,
      ),
    );
  },
};

export const Focused: Story = {
  ...textStory('screen', {}),
  play: async ({ canvasElement }) => {
    const track = trackOf(canvasElement);
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('switch')).toHaveFocus();
    await expect(getComputedStyle(track).outlineWidth).toBe('2px');
    await expect(getComputedStyle(track).outlineColor).toBe(colours.ink);
    await userEvent.keyboard(' ');
    await expect(within(canvasElement).getByRole('switch')).toBeChecked();
  },
};

export const Disabled: Story = {
  ...textStory('photos', { isDisabled: true }),
  play: async ({ canvasElement, args }) => {
    const control = within(canvasElement).getByRole('switch');
    const track = trackOf(canvasElement);
    await expect(getComputedStyle(track).backgroundColor).toBe(colours.off);
    await expect(getComputedStyle(track).borderColor).toBe(colours.line);
    await expect(
      getComputedStyle(control.closest('label') ?? control).color,
    ).toBe(colours.offText);
    await userEvent.click(control, { pointerEventsCheck: 0 });
    await expect(control).not.toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** On and not available keeps the on shape, with the fill in grey. */
export const DisabledOn: Story = {
  ...textStory('photos', { isDisabled: true, isSelected: true }),
  play: async ({ canvasElement }) => {
    const track = trackOf(canvasElement);
    const knob = track.firstElementChild as HTMLElement;
    await expect(getComputedStyle(track).backgroundColor).toBe(colours.offText);
    await expect(getComputedStyle(track).borderColor).toBe(colours.offText);
    await expect(getComputedStyle(knob).backgroundColor).toBe(colours.paper);
    await expect(getComputedStyle(knob).borderTopWidth).toBe('0px');
    await waitFor(() =>
      expect(
        track.getBoundingClientRect().right -
          knob.getBoundingClientRect().right,
      ).toBe(4),
    );
  },
};

const boardClasses = {
  board: 'flex flex-col gap-6 p-4 desk:p-8',
};

/**
 * Every state side by side, for the picture check. On the phone the long
 * Romanian label wraps, and the track must keep its width beside it.
 */
const board: Story = {
  args: Off.args,
  render: (_args, { globals }) => (
    <div className={boardClasses.board}>
      <Switch>{sample('screen', globals.locale)}</Switch>
      <Switch isSelected>{sample('screen', globals.locale)}</Switch>
      <Switch isDisabled>{sample('photos', globals.locale)}</Switch>
      <Switch isDisabled isSelected>
        {sample('photos', globals.locale)}
      </Switch>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('switch')).toHaveLength(4);
    const tracks = canvasElement.querySelectorAll(
      'label > span[aria-hidden="true"]',
    );
    for (const track of tracks) {
      await expect(track.getBoundingClientRect().width).toBe(60);
    }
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
