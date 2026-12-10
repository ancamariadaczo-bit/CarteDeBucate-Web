import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { AlertDialog, Button, type AlertDialogProps } from '..';

type Sample = {
  trigger: string;
  title: string;
  sentence: string;
  cancel: string;
  confirm: string;
  confirming: string;
};

type Question = 'delete' | 'fetchAgain';

/**
 * Sample words for the stories only. The app takes its words from the
 * translations, never from here. The Romanian lines use ă â î ș ț and long
 * words, so we can see how the sentence wraps.
 */
const samples: Record<Question, Record<'ro-RO' | 'en-US', Sample>> = {
  delete: {
    'ro-RO': {
      trigger: 'Șterge rețeta',
      title: 'Ștergi rețeta?',
      sentence:
        'Rețeta „Ciorbă de perișoare cu smântână” dispare împreună cu fotografiile ei. Nu o mai poți recupera.',
      cancel: 'Renunță',
      confirm: 'Șterge rețeta',
      confirming: 'Se șterge rețeta',
    },
    'en-US': {
      trigger: 'Delete the recipe',
      title: 'Delete the recipe?',
      sentence:
        'The recipe “Meatball soup with sour cream” disappears together with its photos. You cannot get it back.',
      cancel: 'Cancel',
      confirm: 'Delete the recipe',
      confirming: 'Deleting the recipe',
    },
  },
  fetchAgain: {
    'ro-RO': {
      trigger: 'Adu din nou',
      title: 'Aduci din nou rețeta?',
      sentence:
        'Citim încă o dată pagina sursă și înlocuim ingredientele și pașii cu cei găsiți acolo.',
      cancel: 'Renunță',
      confirm: 'Adu din nou',
      confirming: 'Se aduce rețeta',
    },
    'en-US': {
      trigger: 'Fetch again',
      title: 'Fetch the recipe again?',
      sentence:
        'We read the source page once more and replace the ingredients and steps with the ones found there.',
      cancel: 'Cancel',
      confirm: 'Fetch again',
      confirming: 'Fetching the recipe',
    },
  },
};

function sampleFor(question: Question, { globals }: StoryContext) {
  return samples[question][globals.locale === 'en-US' ? 'en-US' : 'ro-RO'];
}

/**
 * Colours as the browser reports them, for the look checks below. The veil is
 * paper at 80 %, which Tailwind mixes in the oklab space, so only its strength
 * is checked.
 */
const colours = {
  ink: 'rgb(17, 17, 17)',
  red: 'rgb(179, 38, 30)',
};

type DemoProps = Pick<
  AlertDialogProps,
  'onConfirm' | 'onOpenChange' | 'isConfirmPending' | 'isDanger'
> & { text: Sample; startsOpen: boolean };

/**
 * A screen in small: a button that asks the question, dangerous when the
 * question is. The dialog stays open after a confirmation, as it does in the
 * app until the work is done.
 */
function Demo({ text, startsOpen, onOpenChange, ...props }: DemoProps) {
  const [isOpen, setIsOpen] = useState(startsOpen);

  return (
    <>
      <Button
        variant={props.isDanger ? 'danger' : 'main'}
        onPress={() => {
          setIsOpen(true);
        }}
      >
        {text.trigger}
      </Button>
      <AlertDialog
        {...props}
        isOpen={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          onOpenChange(open);
        }}
        title={text.title}
        cancelLabel={text.cancel}
        confirmLabel={text.confirm}
        confirmPendingLabel={text.confirming}
      >
        {text.sentence}
      </AlertDialog>
    </>
  );
}

const meta = {
  title: 'Blocks/AlertDialog',
  tags: ['!dev'],
  component: AlertDialog,
  parameters: { layout: 'padded' },
  args: {
    isOpen: true,
    onOpenChange: fn(),
    onConfirm: fn(),
    title: '',
    children: '',
    cancelLabel: '',
    confirmLabel: '',
  },
} satisfies Meta<typeof AlertDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function demoStory(question: Question, startsOpen = true): Story {
  return {
    render: (args, context) => (
      <Demo
        onConfirm={args.onConfirm}
        onOpenChange={args.onOpenChange}
        isConfirmPending={args.isConfirmPending}
        isDanger={args.isDanger}
        text={sampleFor(question, context)}
        startsOpen={startsOpen}
      />
    ),
  };
}

export const DangerousConfirm: Story = {
  ...demoStory('delete'),
  args: { isDanger: true },
  play: async ({ context }) => {
    const text = sampleFor('delete', context);
    const dialog = await screen.findByRole('alertdialog', { name: text.title });
    await expect(dialog).toHaveAccessibleDescription(text.sentence);
    await expect(
      within(dialog).getByRole('button', { name: text.cancel }),
    ).toHaveFocus();

    const confirm = within(dialog).getByRole('button', { name: text.confirm });
    await expect(getComputedStyle(confirm).color).toBe(colours.red);

    const box = dialog.parentElement as HTMLElement;
    await expect(getComputedStyle(box).borderTopColor).toBe(colours.ink);
    await expect(getComputedStyle(box).borderTopLeftRadius).toBe('20px');
    await expect(getComputedStyle(box).boxShadow).toBe('none');
    await expect(
      getComputedStyle(box.parentElement as HTMLElement).backgroundColor,
    ).toMatch(/^oklab\(0\.99\d* .* \/ 0\.8\)$/);
  },
};

export const MainConfirm: Story = {
  ...demoStory('fetchAgain'),
  play: async ({ context }) => {
    const text = sampleFor('fetchAgain', context);
    const dialog = await screen.findByRole('alertdialog');
    const confirm = within(dialog).getByRole('button', { name: text.confirm });
    await expect(getComputedStyle(confirm).backgroundColor).toBe(colours.ink);
  },
};

/** The dialog stays open after a confirmation, until the screen closes it. */
export const ConfirmKeepsItOpen: Story = {
  name: 'Test: confirm keeps it open',
  ...demoStory('fetchAgain'),
  play: async ({ args, context }) => {
    const text = sampleFor('fetchAgain', context);
    const dialog = await screen.findByRole('alertdialog');

    await userEvent.click(
      within(dialog).getByRole('button', { name: text.confirm }),
    );
    await expect(args.onConfirm).toHaveBeenCalledOnce();
    await expect(dialog).toBeInTheDocument();
  },
};

export const WaitingAfterConfirm: Story = {
  ...demoStory('delete'),
  args: { isDanger: true, isConfirmPending: true },
  play: async ({ context }) => {
    const text = sampleFor('delete', context);
    const dialog = await screen.findByRole('alertdialog');
    const confirm = within(dialog).getByRole('button', { name: text.confirm });
    await expect(
      within(confirm).getByRole('progressbar', { name: text.confirming }),
    ).toBeInTheDocument();
    await expect(
      within(dialog).getByRole('button', { name: text.cancel }),
    ).toBeDisabled();
    await expect(dialog).toHaveFocus();
    await expect(getComputedStyle(dialog).outlineStyle).toBe('none');
  },
};

/**
 * While the confirmation waits, presses do nothing. Kept apart from the
 * waiting look, because Storybook runs these presses when the story opens.
 */
export const NoPressesWhileWaiting: Story = {
  name: 'Test: no presses while waiting',
  ...demoStory('delete'),
  args: { isDanger: true, isConfirmPending: true },
  play: async ({ args, context }) => {
    const text = sampleFor('delete', context);
    const dialog = await screen.findByRole('alertdialog');

    const confirm = within(dialog).getByRole('button', { name: text.confirm });
    await userEvent.click(confirm);
    await expect(args.onConfirm).not.toHaveBeenCalled();

    await userEvent.keyboard('{Escape}');
    await expect(args.onOpenChange).not.toHaveBeenCalled();

    await userEvent.tab();
    await expect(confirm).toHaveFocus();
    await expect(getComputedStyle(confirm).outlineWidth).toBe('2px');
  },
};

/** Opens from its button, cancels with Escape and gives the focus back. */
export const OpensAndCancels: Story = {
  name: 'Test: opens, cancels, focus returns',
  ...demoStory('delete', false),
  args: { isDanger: true },
  play: async ({ args, context }) => {
    const text = sampleFor('delete', context);
    const trigger = screen.getByRole('button', { name: text.trigger });

    await userEvent.click(trigger);
    await expect(
      await screen.findByRole('button', { name: text.cancel }),
    ).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
    await expect(trigger).toHaveFocus();

    await userEvent.click(trigger);
    await userEvent.click(
      await screen.findByRole('button', { name: text.cancel }),
    );
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    await expect(args.onOpenChange).toHaveBeenCalledTimes(2);
  },
};

/** The button that asks a question that is not dangerous, still closed. */
export const OpensMainQuestion: Story = {
  ...demoStory('fetchAgain', false),
  play: async ({ context }) => {
    const text = sampleFor('fetchAgain', context);
    const trigger = screen.getByRole('button', { name: text.trigger });
    await expect(getComputedStyle(trigger).backgroundColor).toBe(colours.ink);
  },
};

/**
 * The open question over a page, for the picture check. Only one dialog can
 * be open at a time, so the main and waiting looks have their own stories.
 */
function boardStory(boxWidth: number): Story {
  return {
    ...demoStory('delete'),
    args: { isDanger: true },
    parameters: { layout: 'fullscreen', controls: { disable: true } },
    play: async ({ context }) => {
      const text = sampleFor('delete', context);
      const dialog = await screen.findByRole('alertdialog', {
        name: text.title,
      });
      await expect(
        (dialog.parentElement as HTMLElement).getBoundingClientRect().width,
      ).toBe(boxWidth);
    },
  };
}

/** On a phone 390 wide, the box keeps 16 at each side. */
export const BoardPhone: Story = {
  ...boardStory(358),
  globals: { viewport: { value: 'phone' } },
};

/** On a desktop the box is 480 wide, centred. */
export const BoardDesktop: Story = {
  ...boardStory(480),
  globals: { viewport: { value: 'desktop' } },
};
