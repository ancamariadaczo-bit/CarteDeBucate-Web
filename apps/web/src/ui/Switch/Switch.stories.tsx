import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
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
  long: {
    ro: 'Păstrează ecranul aprins tot timpul cât gătești, chiar și când telefonul stă nemișcat pe masă',
    en: 'Keep the screen on the whole time you cook, even when the phone lies still on the table',
  },
};

/** The names of the board's rows and columns, in both languages. */
const boardNames = {
  rest: { ro: 'În repaus', en: 'At rest' },
  notAvailable: { ro: 'Indisponibil', en: 'Not available' },
  longLabel: { ro: 'Etichetă lungă', en: 'Long label' },
  tryIt: { ro: 'Încearcă', en: 'Try it' },
  off: { ro: 'Oprit', en: 'Off' },
  on: { ro: 'Pornit', en: 'On' },
  tryItHint: {
    ro: 'Treci cu mouse-ul peste el, apasă Tab, apoi Spațiu sau click.',
    en: 'Point at it, press Tab, then Space or click.',
  },
};

function boardName(name: keyof typeof boardNames, locale: unknown) {
  return boardNames[name][locale === 'en-US' ? 'en' : 'ro'];
}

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
  tags: ['!dev'],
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
  page: 'flex flex-col gap-10 p-4 desk:p-8',
  row: 'flex flex-col gap-3 desk:flex-row desk:gap-8',
  rowName: 'w-40 shrink-0 text-label text-grey uppercase desk:pt-3',
  cells: 'flex flex-col gap-6 desk:flex-row desk:gap-10',
  cell: 'flex flex-col gap-1 desk:w-96',
  cellName: 'text-small text-grey',
};

function BoardRow({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section className={boardClasses.row} aria-label={name}>
      <p className={boardClasses.rowName}>{name}</p>
      <div className={boardClasses.cells}>{children}</div>
    </section>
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
 * Every state of the switch, for the catalog page and the picture check: rows
 * are states, columns are off and on. On a phone the columns stack. The last row is a live
 * switch, because pointer over and keyboard focus only show when a person
 * points at it or tabs to it.
 */
const board: Story = {
  args: Off.args,
  parameters: { controls: { disable: true } },
  render: (_args, { globals }) => {
    const name = (key: keyof typeof boardNames) =>
      boardName(key, globals.locale);
    return (
      <div className={boardClasses.page}>
        <BoardRow name={name('rest')}>
          <BoardCell name={name('off')}>
            <Switch isSelected={false}>
              {sample('screen', globals.locale)}
            </Switch>
          </BoardCell>
          <BoardCell name={name('on')}>
            <Switch isSelected>{sample('screen', globals.locale)}</Switch>
          </BoardCell>
        </BoardRow>
        <BoardRow name={name('notAvailable')}>
          <BoardCell name={name('off')}>
            <Switch isDisabled>{sample('photos', globals.locale)}</Switch>
          </BoardCell>
          <BoardCell name={name('on')}>
            <Switch isDisabled isSelected>
              {sample('photos', globals.locale)}
            </Switch>
          </BoardCell>
        </BoardRow>
        <BoardRow name={name('longLabel')}>
          <BoardCell name={name('off')}>
            <Switch isSelected={false}>{sample('long', globals.locale)}</Switch>
          </BoardCell>
        </BoardRow>
        <BoardRow name={name('tryIt')}>
          <BoardCell name={name('tryItHint')}>
            <Switch>{sample('screen', globals.locale)}</Switch>
          </BoardCell>
        </BoardRow>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('switch')).toHaveLength(6);
    const tracks = canvasElement.querySelectorAll(
      'label > span[aria-hidden="true"]',
    );
    for (const track of tracks) {
      await expect(track.getBoundingClientRect().width).toBe(60);
    }
  },
};

/** The board at the phone width, where the long label wraps beside the track. */
export const BoardPhone: Story = {
  ...board,
  globals: { viewport: { value: 'phone' } },
};

/** The board at the desktop width. */
export const BoardDesktop: Story = {
  ...board,
  globals: { viewport: { value: 'desktop' } },
};
