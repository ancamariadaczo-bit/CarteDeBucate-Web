import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ProblemMessage } from '..';

type Sample = {
  problem: string;
  longProblem: string;
  action: string;
};

/**
 * Sample words for the stories only. The app takes its words from the
 * translations, never from here. The Romanian lines use ă â î ș ț and long
 * words, so we can see how the message wraps.
 */
const samples: Record<'ro-RO' | 'en-US', Sample> = {
  'ro-RO': {
    problem: 'Nu am putut citi rețeta de pe pagina aceasta.',
    longProblem:
      'Nu am putut salva modificările, pentru că legătura cu serverul s-a întrerupt. Verificați conexiunea și încercați din nou.',
    action: 'Încearcă din nou',
  },
  'en-US': {
    problem: 'We could not read the recipe on this page.',
    longProblem:
      'We could not save your changes, because the connection to the server dropped. Check your connection and try again.',
    action: 'Try again',
  },
};

function sampleFor({ globals }: StoryContext) {
  return globals.locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}

/**
 * The browser reports colours as rgb numbers, so this is the red #B3261E from
 * the design tokens, written the way the browser gives it back.
 */
const redInBrowser = 'rgb(179, 38, 30)';

/** The light red fill #FBEDEC behind the way out while it is pressed. */
const redHoverInBrowser = 'rgb(251, 237, 236)';

const meta = {
  title: 'Blocks/ProblemMessage',
  tags: ['!dev'],
  component: ProblemMessage,
  parameters: { layout: 'padded' },
  args: { children: '' },
} satisfies Meta<typeof ProblemMessage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WithAction: Story = {
  args: { onAction: fn() },
  render: (args, context) => (
    <ProblemMessage {...args} actionLabel={sampleFor(context).action}>
      {sampleFor(context).problem}
    </ProblemMessage>
  ),
  play: async ({ args, canvasElement, context }) => {
    const message = within(canvasElement).getByRole('alert');
    const style = getComputedStyle(message);
    await expect(style.borderTopColor).toBe(redInBrowser);
    await expect(style.color).toBe(redInBrowser);
    await expect(style.borderTopLeftRadius).toBe('14px');

    const action = within(message).getByRole('button', {
      name: sampleFor(context).action,
    });
    await userEvent.click(action);
    await expect(args.onAction).toHaveBeenCalledOnce();
    await expect(action).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onAction).toHaveBeenCalledTimes(2);
  },
};

function wayOut(canvasElement: HTMLElement) {
  return within(canvasElement).getByRole('button');
}

export const PointerOver: Story = {
  ...WithAction,
  play: async ({ canvasElement }) => {
    const button = wayOut(canvasElement);
    await expect(getComputedStyle(button).textDecorationThickness).toBe('1px');
    await userEvent.hover(button);
    await waitFor(() =>
      expect(getComputedStyle(button).textDecorationThickness).toBe('2px'),
    );
  },
};

export const Pressed: Story = {
  ...WithAction,
  play: async ({ canvasElement }) => {
    const button = wayOut(canvasElement);
    await userEvent.pointer({ keys: '[MouseLeft>]', target: button });
    await waitFor(() =>
      expect(getComputedStyle(button).backgroundColor).toBe(redHoverInBrowser),
    );
  },
};

export const Focused: Story = {
  ...WithAction,
  play: async ({ canvasElement }) => {
    const button = wayOut(canvasElement);
    await userEvent.tab();
    await expect(button).toHaveFocus();
    const style = getComputedStyle(button);
    await expect(style.outlineWidth).toBe('2px');
    await expect(style.borderTopLeftRadius).toBe('8px');
  },
};

export const MessageOnly: Story = {
  render: (args, context) => (
    <ProblemMessage {...args}>{sampleFor(context).problem}</ProblemMessage>
  ),
  play: async ({ canvasElement }) => {
    const message = within(canvasElement).getByRole('alert');
    await expect(within(message).queryByRole('button')).toBeNull();
    await expect(message.getBoundingClientRect().height).toBe(52);
  },
};

export const LongText: Story = {
  args: { onAction: fn() },
  render: (args, context) => (
    <ProblemMessage {...args} actionLabel={sampleFor(context).action}>
      {sampleFor(context).longProblem}
    </ProblemMessage>
  ),
};

function Board({ text }: { text: Sample }) {
  return (
    <div className="flex flex-col gap-4">
      <ProblemMessage actionLabel={text.action} onAction={() => {}}>
        {text.problem}
      </ProblemMessage>
      <ProblemMessage>{text.problem}</ProblemMessage>
      <ProblemMessage actionLabel={text.action} onAction={() => {}}>
        {text.longProblem}
      </ProblemMessage>
    </div>
  );
}

/**
 * Every state on one board, for the picture check: with a way out, without
 * one, and a message long enough to wrap.
 */
const board: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: (_args, context) => {
    const text = sampleFor(context);
    return (
      <div className="p-4">
        <Board text={text} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('alert')).toHaveLength(3);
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
