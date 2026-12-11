import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Button, Dialog, type DialogProps } from '..';
import { sampleFor } from '../storySamples';

type Sample = {
  trigger: string;
  title: string;
  body: string;
  close: string;
  cancel: string;
  confirm: string;
};

/**
 * Sample words for the stories only. The app takes its words from the
 * translations, never from here. The Romanian lines use ă â î ș ț and long
 * words, so we can see how the title and the body wrap.
 */
const samples: Record<'ro-RO' | 'en-US', Sample> = {
  'ro-RO': {
    trigger: 'Adaugă la cumpărături',
    title: 'Adaugi ingredientele în lista de cumpărături?',
    body: 'Cele nouă ingrediente ale rețetei „Ciorbă de perișoare cu smântână” intră în lista ta. Le poți bifa pe rând în magazin.',
    close: 'Închide',
    cancel: 'Renunță',
    confirm: 'Adaugă în listă',
  },
  'en-US': {
    trigger: 'Add to shopping',
    title: 'Add the ingredients to the shopping list?',
    body: 'The nine ingredients of “Meatball soup with sour cream” go into your list. You can tick them off one by one in the shop.',
    close: 'Close',
    cancel: 'Cancel',
    confirm: 'Add to the list',
  },
};

/** Colours as the browser reports them, for the look checks below. */
const colours = {
  ink: 'rgb(17, 17, 17)',
};

type DemoProps = Pick<DialogProps, 'onConfirm' | 'onOpenChange'> & {
  text: Sample;
  startsOpen: boolean;
  /** The body repeats its sample this many times, to make it taller than the screen. */
  bodyRepeats: number;
};

/**
 * A screen in small: a button that opens the dialog. The dialog stays open
 * after a confirmation, as it does in the app until the work is done.
 */
function Demo({
  text,
  startsOpen,
  bodyRepeats,
  onOpenChange,
  onConfirm,
}: DemoProps) {
  const [isOpen, setIsOpen] = useState(startsOpen);

  return (
    <>
      <Button
        variant="outline"
        onPress={() => {
          setIsOpen(true);
        }}
      >
        {text.trigger}
      </Button>
      <Dialog
        isOpen={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          onOpenChange(open);
        }}
        title={text.title}
        closeLabel={text.close}
        cancelLabel={text.cancel}
        confirmLabel={text.confirm}
        onConfirm={onConfirm}
      >
        {Array.from({ length: bodyRepeats }, (_, index) => (
          <p key={index}>{text.body}</p>
        ))}
      </Dialog>
    </>
  );
}

const meta = {
  title: 'Blocks/Dialog',
  tags: ['!dev'],
  component: Dialog,
  parameters: { layout: 'padded' },
  args: {
    isOpen: true,
    onOpenChange: fn(),
    onConfirm: fn(),
    title: '',
    closeLabel: '',
    children: '',
    cancelLabel: '',
    confirmLabel: '',
  },
} satisfies Meta<typeof Dialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function demoStory(startsOpen = true, bodyRepeats = 1): Story {
  return {
    render: (args, context) => (
      <Demo
        onConfirm={args.onConfirm}
        onOpenChange={args.onOpenChange}
        text={sampleFor(samples, context)}
        startsOpen={startsOpen}
        bodyRepeats={bodyRepeats}
      />
    ),
  };
}

/** Opens from its button with the focus on the dialog, so Tab starts inside it. */
export const Open: Story = {
  ...demoStory(),
  play: async ({ context }) => {
    const text = sampleFor(samples, context);
    const dialog = await screen.findByRole('dialog', { name: text.title });
    await expect(dialog).toHaveFocus();
    await expect(getComputedStyle(dialog).outlineStyle).toBe('none');
    await expect(
      within(dialog).getByRole('button', { name: text.close }),
    ).toBeInTheDocument();
    await expect(
      getComputedStyle(
        within(dialog).getByRole('button', { name: text.confirm }),
      ).backgroundColor,
    ).toBe(colours.ink);
  },
};

/** The dialog stays open after a confirmation, until the screen closes it. */
export const ConfirmKeepsItOpen: Story = {
  name: 'Test: confirm keeps it open',
  ...demoStory(),
  play: async ({ args, context }) => {
    const text = sampleFor(samples, context);
    const dialog = await screen.findByRole('dialog');

    await userEvent.click(
      within(dialog).getByRole('button', { name: text.confirm }),
    );
    await expect(args.onConfirm).toHaveBeenCalledOnce();
    await expect(dialog).toBeInTheDocument();
  },
};

/**
 * Tab goes round the close button, the body, which can take the focus so the
 * keyboard can scroll it, and the two buttons, and never leaves the dialog.
 */
export const KeepsFocusInside: Story = {
  name: 'Test: focus stays inside',
  ...demoStory(),
  play: async ({ context }) => {
    const text = sampleFor(samples, context);
    const dialog = await screen.findByRole('dialog');
    const close = within(dialog).getByRole('button', { name: text.close });

    await userEvent.tab();
    await expect(close).toHaveFocus();
    await expect(getComputedStyle(close).outlineWidth).toBe('2px');
    await userEvent.tab();
    const body = dialog.children[1] as HTMLElement;
    await expect(body).toHaveFocus();
    await expect(getComputedStyle(body).outlineWidth).toBe('2px');
    await userEvent.tab();
    await expect(
      within(dialog).getByRole('button', { name: text.cancel }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(
      within(dialog).getByRole('button', { name: text.confirm }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(close).toHaveFocus();
  },
};

/**
 * Opens from its button and closes in each of its four ways, giving the
 * focus back to the button every time.
 */
export const OpensAndCloses: Story = {
  name: 'Test: opens, closes four ways, focus returns',
  ...demoStory(false),
  play: async ({ args, context }) => {
    const text = sampleFor(samples, context);
    const trigger = screen.getByRole('button', { name: text.trigger });

    const closeWith = async (
      giveUp: (dialog: HTMLElement) => Promise<unknown>,
    ) => {
      await userEvent.click(trigger);
      await giveUp(await screen.findByRole('dialog'));
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
      await expect(trigger).toHaveFocus();
    };

    await closeWith(() => userEvent.keyboard('{Escape}'));
    await closeWith((dialog) =>
      userEvent.click(within(dialog).getByRole('button', { name: text.close })),
    );
    await closeWith((dialog) =>
      userEvent.click(
        within(dialog).getByRole('button', { name: text.cancel }),
      ),
    );
    await closeWith((dialog) =>
      userEvent.click(
        (dialog.parentElement as HTMLElement).parentElement as HTMLElement,
      ),
    );
    await expect(args.onOpenChange).toHaveBeenCalledTimes(4);
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
    await expect(args.onConfirm).not.toHaveBeenCalled();
  },
};

/** The button that opens the dialog, still closed, for the catalog. */
export const OpensDialog: Story = {
  ...demoStory(false),
  play: async ({ context }) => {
    const text = sampleFor(samples, context);
    await expect(
      screen.getByRole('button', { name: text.trigger }),
    ).toBeInTheDocument();
    await expect(screen.queryByRole('dialog')).toBeNull();
  },
};

type BoardLook = {
  boxWidth: number;
  /** The box sits on the bottom edge as a sheet, or floats in the middle. */
  isSheet: boolean;
  bottomRadius: string;
  mainHeight: number;
};

/**
 * The open dialog over a page, for the picture check, with the sizes the
 * design gives at each width.
 */
function boardStory(look: BoardLook): Story {
  return {
    ...demoStory(),
    parameters: { layout: 'fullscreen', controls: { disable: true } },
    play: async ({ context }) => {
      const text = sampleFor(samples, context);
      const dialog = await screen.findByRole('dialog', { name: text.title });
      const box = dialog.parentElement as HTMLElement;
      const veil = box.parentElement as HTMLElement;
      /**
       * The box rises 16 px as it appears, so it is measured once it has
       * reached its place: on the bottom edge, or with as much room above it
       * as below it.
       */
      await waitFor(
        () => {
          const room = veil.getBoundingClientRect();
          const place = box.getBoundingClientRect();
          const roomBelow = room.bottom - place.bottom;
          return expect(
            look.isSheet ? roomBelow : roomBelow - (place.top - room.top),
          ).toBe(0);
        },
        { timeout: 2000 },
      );
      const boxRect = box.getBoundingClientRect();
      await expect(boxRect.width).toBe(look.boxWidth);
      await expect(getComputedStyle(box).borderTopColor).toBe(colours.ink);
      await expect(getComputedStyle(box).borderTopLeftRadius).toBe('20px');
      await expect(getComputedStyle(box).borderBottomLeftRadius).toBe(
        look.bottomRadius,
      );
      await expect(getComputedStyle(box).boxShadow).toBe('none');
      await expect(getComputedStyle(veil).backgroundColor).toMatch(
        /^oklab\(0\.99\d* .* \/ 0\.8\)$/,
      );

      const close = within(dialog).getByRole('button', { name: text.close });
      await expect(close.getBoundingClientRect().width).toBe(46);

      const cancel = within(dialog).getByRole('button', { name: text.cancel });
      const main = within(dialog).getByRole('button', { name: text.confirm });
      const mainRect = main.getBoundingClientRect();
      const cancelRect = cancel.getBoundingClientRect();
      await expect(mainRect.height).toBe(look.mainHeight);
      if (look.isSheet) {
        await expect(mainRect.width).toBe(boxRect.width - 32);
        await expect(cancelRect.width).toBe(mainRect.width);
        await expect(mainRect.bottom).toBeLessThan(cancelRect.top);
      } else {
        await expect(cancelRect.right).toBeLessThan(mainRect.left);
        /** The padding of 28 inside the edge of 1. */
        await expect(boxRect.right - mainRect.right).toBe(29);
      }
    },
  };
}

/** On a phone 390 wide, a sheet on the bottom edge with full-width buttons, main on top. */
export const BoardPhone: Story = {
  ...boardStory({
    boxWidth: 390,
    isSheet: true,
    bottomRadius: '0px',
    mainHeight: 58,
  }),
  globals: { viewport: { value: 'phone' } },
};

/** On a desktop, a box 560 wide in the middle with its buttons at the right. */
export const BoardDesktop: Story = {
  ...boardStory({
    boxWidth: 560,
    isSheet: false,
    bottomRadius: '20px',
    mainHeight: 46,
  }),
  globals: { viewport: { value: 'desktop' } },
};

/**
 * A body taller than the screen scrolls on its own, between the title and the
 * buttons, and the dialog keeps 24 px of the veil above it.
 */
function longBodyStory(): Story {
  return {
    ...demoStory(true, 30),
    parameters: { layout: 'fullscreen', controls: { disable: true } },
    play: async ({ context }) => {
      const text = sampleFor(samples, context);
      const dialog = await screen.findByRole('dialog', { name: text.title });
      const box = dialog.parentElement as HTMLElement;
      const veil = box.parentElement as HTMLElement;
      const body = dialog.children[1] as HTMLElement;
      const main = within(dialog).getByRole('button', { name: text.confirm });
      const title = within(dialog).getByRole('heading', { name: text.title });

      await waitFor(
        () =>
          expect(
            box.getBoundingClientRect().top - veil.getBoundingClientRect().top,
          ).toBeGreaterThanOrEqual(24),
        { timeout: 2000 },
      );
      await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);

      const boxRect = box.getBoundingClientRect();
      await expect(title.getBoundingClientRect().top).toBeGreaterThan(
        boxRect.top,
      );
      await expect(main.getBoundingClientRect().bottom).toBeLessThan(
        boxRect.bottom,
      );

      body.scrollTop = body.scrollHeight;
      await expect(body.scrollTop).toBeGreaterThan(0);
      await expect(title.getBoundingClientRect().top).toBeGreaterThan(
        boxRect.top,
      );
    },
  };
}

export const LongBodyPhone: Story = {
  ...longBodyStory(),
  globals: { viewport: { value: 'phone' } },
};

export const LongBodyDesktop: Story = {
  ...longBodyStory(),
  globals: { viewport: { value: 'desktop' } },
};
