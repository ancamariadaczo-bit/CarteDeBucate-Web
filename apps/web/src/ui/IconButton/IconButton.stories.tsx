import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { icons, type IconName } from '../Icon/icons';
import { IconButton, type IconButtonProps } from './IconButton';

/**
 * Sample spoken names for Storybook only; the app passes its own translated
 * text. Romanian comes first and uses ă â î ș ț.
 */
const samples = {
  close: { ro: 'Închide', en: 'Close' },
  back: { ro: 'Înapoi la rețete', en: 'Back to the recipes' },
  more: { ro: 'Mai multe acțiuni', en: 'More actions' },
  print: { ro: 'Tipărește rețeta', en: 'Print the recipe' },
  account: { ro: 'Contul tău, Ștefan', en: 'Your account, Ștefan' },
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
  paperPressed: 'rgb(228, 228, 228)',
  line: 'rgb(222, 222, 222)',
  offText: 'rgb(138, 138, 138)',
};

/**
 * The stories stay out of the sidebar, where the group catalog pages show the
 * blocks, but they still run as tests on every change.
 */
const meta = {
  title: 'Blocks/IconButton',
  component: IconButton,
  args: { onPress: fn() },
  tags: ['!dev'],
  argTypes: {
    icon: { control: 'select', options: Object.keys(icons) },
    size: { control: 'select', options: ['default', 'large'] },
  },
} satisfies Meta<typeof IconButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Leaves out the label and onPress from each side of the icon-or-text choice
 * on its own, because Omit on the whole choice would merge the two sides.
 */
type StoryArgs<Props> = Props extends unknown
  ? Omit<Props, 'label' | 'onPress'>
  : never;

function labelStory(label: Sample, args: StoryArgs<IconButtonProps>): Story {
  return {
    args: { ...args, label: samples[label].ro },
    render: (storyArgs, { globals }) => (
      <IconButton {...storyArgs} label={sample(label, globals.locale)} />
    ),
  };
}

export const Rest: Story = {
  ...labelStory('close', { icon: 'close' }),
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button');
    const box = button.getBoundingClientRect();
    await expect(box.width).toBe(46);
    await expect(box.height).toBe(46);
    await expect(getComputedStyle(button).backgroundColor).toBe(colours.paper);
    await expect(getComputedStyle(button).borderColor).toBe(colours.ink);
    await expect(
      button.querySelector('svg')?.getBoundingClientRect().width,
    ).toBe(20);
    await userEvent.click(button);
    await expect(args.onPress).toHaveBeenCalledOnce();
  },
};

export const PointerOver: Story = {
  ...labelStory('close', { icon: 'close' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await userEvent.hover(button);
    await waitFor(() =>
      expect(getComputedStyle(button).backgroundColor).toBe(colours.paperHover),
    );
  },
};

export const Pressed: Story = {
  ...labelStory('close', { icon: 'close' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await userEvent.pointer({ keys: '[MouseLeft>]', target: button });
    await waitFor(() =>
      expect(getComputedStyle(button).backgroundColor).toBe(
        colours.paperPressed,
      ),
    );
  },
};

export const Focused: Story = {
  ...labelStory('back', { icon: 'back' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineWidth).toBe('2px');
    await expect(getComputedStyle(button).outlineColor).toBe(colours.ink);
    await expect(getComputedStyle(button).outlineOffset).toBe('2px');
  },
};

export const Disabled: Story = {
  ...labelStory('print', { icon: 'print', isDisabled: true }),
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(getComputedStyle(button).color).toBe(colours.offText);
    await expect(getComputedStyle(button).borderColor).toBe(colours.line);
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

/** One or two letters in place of the icon, as on the account button. */
export const WithText: Story = {
  ...labelStory('account', { text: 'Ș' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(button.querySelector('svg')).toBeNull();
    await expect(getComputedStyle(button).fontSize).toBe('15px');
    await expect(getComputedStyle(button).fontWeight).toBe('500');
  },
};

/** Beside the main button on a phone. */
export const Large: Story = {
  ...labelStory('more', { icon: 'more', size: 'large' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(button.getBoundingClientRect().width).toBe(58);
    await expect(button.getBoundingClientRect().height).toBe(58);
    await expect(
      button.querySelector('svg')?.getBoundingClientRect().width,
    ).toBe(22);
  },
};

const boardClasses = {
  board: 'flex flex-col gap-6 p-4 desk:p-8',
  row: 'flex flex-wrap items-center gap-4',
};

const boardIcons = [
  { icon: 'close', label: 'close' },
  { icon: 'back', label: 'back' },
  { icon: 'more', label: 'more' },
  { icon: 'print', label: 'print' },
] as const satisfies { icon: IconName; label: Sample }[];

/** Every icon, size and kind side by side, at rest and not available. */
const board: Story = {
  args: Rest.args,
  render: (_args, { globals }) => (
    <div className={boardClasses.board}>
      {(['default', 'large'] as const).map((size) => (
        <div key={size} className={boardClasses.row}>
          {boardIcons.map(({ icon, label }) => (
            <IconButton
              key={icon}
              icon={icon}
              size={size}
              label={sample(label, globals.locale)}
            />
          ))}
          <IconButton
            text="Ș"
            size={size}
            label={sample('account', globals.locale)}
          />
          <IconButton
            icon="print"
            size={size}
            isDisabled
            label={sample('print', globals.locale)}
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('button')).toHaveLength(12);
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
