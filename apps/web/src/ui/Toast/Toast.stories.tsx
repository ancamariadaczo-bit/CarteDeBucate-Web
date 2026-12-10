import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { showSavedMessage, ToastRegion, type SavedMessageProps } from '..';
import { SavedMessage } from './Toast';

/** Sample words for the stories only. The app takes its words from the translations, never from here. */
const samples = {
  'ro-RO': {
    text: 'Rețeta a fost salvată',
    actionLabel: 'Anulează',
    page: 'Ciorbă rădăuțeană cu smântână și usturoi',
    plain: 'Doar mesajul',
    withAction: 'Mesajul cu o acțiune',
  },
  'en-US': {
    text: 'Recipe saved',
    actionLabel: 'Undo',
    page: 'Rădăuți sour soup with sour cream and garlic',
    plain: 'Message only',
    withAction: 'Message with an action',
  },
};

function sampleFor({ globals }: Pick<StoryContext, 'globals'>) {
  return globals.locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}

const onAction = fn();

/**
 * Each story shows its message as a screen would, through showSavedMessage, so
 * it leaves after five seconds like in the app. Remount the story to see it
 * again; hovering the message pauses its time.
 */
const meta = {
  title: 'Blocks/Toast',
  tags: ['!dev'],
  component: ToastRegion,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ToastRegion>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Saved: Story = {
  beforeEach: (context) => {
    showSavedMessage({ text: sampleFor(context).text });
  },
  play: async ({ canvasElement, globals }) => {
    const page = within(canvasElement.ownerDocument.body);
    const message = await page.findByRole('alertdialog', {
      name: sampleFor({ globals }).text,
    });
    await expect(within(message).getAllByRole('button')).toHaveLength(1);
  },
};

export const WithAction: Story = {
  beforeEach: (context) => {
    onAction.mockClear();
    const { text, actionLabel } = sampleFor(context);
    showSavedMessage({ text, actionLabel, onAction });
  },
  play: async ({ canvasElement, globals }) => {
    const { text, actionLabel } = sampleFor({ globals });
    const page = within(canvasElement.ownerDocument.body);
    await page.findByRole('alertdialog', { name: text });

    await userEvent.click(page.getByRole('button', { name: actionLabel }));

    await expect(onAction).toHaveBeenCalledOnce();
    await waitFor(() =>
      expect(page.queryByRole('alertdialog', { name: text })).toBeNull(),
    );
  },
};

const boardClasses = {
  board: 'flex flex-col gap-8 p-4 text-ink desk:p-6',
  page: 'text-title',
  state: 'flex flex-col gap-3',
  name: 'text-label text-grey uppercase',
  message: 'w-full desk:w-95',
};

function Board({ text }: { text: (typeof samples)['ro-RO'] }) {
  const states: [string, SavedMessageProps][] = [
    [text.plain, { text: text.text }],
    [
      text.withAction,
      { text: text.text, actionLabel: text.actionLabel, onAction },
    ],
  ];
  return (
    <div className={boardClasses.board}>
      <p className={boardClasses.page}>{text.page}</p>
      {states.map(([name, content]) => (
        <div key={name} className={boardClasses.state}>
          <p className={boardClasses.name}>{name}</p>
          <div className={boardClasses.message}>
            <SavedMessage toast={{ key: name, content }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Both states drawn in place for the picture check, at the width the region
 * gives them, with the live message at its real spot at the bottom.
 */
const board: Story = {
  ...WithAction,
  parameters: { controls: { disable: true } },
  render: (_args, context) => (
    <>
      <Board text={sampleFor(context)} />
      <ToastRegion />
    </>
  ),
  play: async ({ canvasElement, globals }) => {
    const page = within(canvasElement.ownerDocument.body);
    await waitFor(() =>
      expect(
        page.getAllByRole('alertdialog', { name: sampleFor({ globals }).text }),
      ).toHaveLength(3),
    );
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
