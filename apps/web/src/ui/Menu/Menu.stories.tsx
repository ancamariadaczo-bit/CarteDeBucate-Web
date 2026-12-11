import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { sampleFor } from '../storySamples';
import { Menu, type MenuItemData } from './Menu';

/**
 * Sample text for Storybook only; the app passes its own translated text. The
 * account menu opens from the round button with the initial, the recipe menu
 * from the more button or a pill. Romanian comes first and uses ă â î ș ț, so
 * we can see the letters and the widest item.
 */
const samples = {
  'ro-RO': {
    account: 'Contul tău, Ștefan',
    initial: 'Ș',
    accountItems: [
      { id: 'account', text: 'Contul meu' },
      { id: 'password', text: 'Schimbă parola' },
      { id: 'sign-out', text: 'Ieși din cont' },
    ],
    more: 'Mai multe acțiuni',
    actions: 'Acțiuni',
    recipeItems: [
      { id: 'edit', text: 'Editează rețeta' },
      { id: 'print', text: 'Tipărește' },
      { id: 'copy-link', text: 'Copiază legătura către rețetă' },
      { id: 'share', text: 'Trimite familiei', isDisabled: true },
    ],
  },
  'en-US': {
    account: 'Your account, Ștefan',
    initial: 'Ș',
    accountItems: [
      { id: 'account', text: 'My account' },
      { id: 'password', text: 'Change password' },
      { id: 'sign-out', text: 'Sign out' },
    ],
    more: 'More actions',
    actions: 'Actions',
    recipeItems: [
      { id: 'edit', text: 'Edit the recipe' },
      { id: 'print', text: 'Print' },
      { id: 'copy-link', text: 'Copy the link to the recipe' },
      { id: 'share', text: 'Send to the family', isDisabled: true },
    ],
  },
} satisfies Record<
  string,
  {
    account: string;
    initial: string;
    accountItems: MenuItemData[];
    more: string;
    actions: string;
    recipeItems: MenuItemData[];
  }
>;

/** The names of the board's rows and columns, in both languages. */
const boardNames = {
  'ro-RO': {
    rest: 'În repaus',
    tryIt: 'Încearcă',
    roundButton: 'Buton rotund',
    pill: 'Buton pastilă',
    tryItHint:
      'Apasă butonul, treci cu mouse-ul peste rânduri sau folosește săgețile. Ultimul rând este indisponibil.',
  },
  'en-US': {
    rest: 'At rest',
    tryIt: 'Try it',
    roundButton: 'Round button',
    pill: 'Pill button',
    tryItHint:
      'Press the button, point at the rows or use the arrows. The last row is not available.',
  },
};

/** Colours as the browser reports them, for the look checks below. */
const colours = {
  ink: 'rgb(17, 17, 17)',
  paper: 'rgb(255, 255, 255)',
  paperHover: 'rgb(243, 243, 243)',
  paperPressed: 'rgb(228, 228, 228)',
  offText: 'rgb(138, 138, 138)',
  transparent: 'rgba(0, 0, 0, 0)',
};

/**
 * A story sits 16 px in from the edge, as a button on a page does, because
 * React Aria keeps a popover 12 px away from the edge of the window.
 */
const storyClasses = { inset: 'p-4' };

function Inset({ children }: { children: ReactNode }) {
  return <div className={storyClasses.inset}>{children}</div>;
}

/**
 * The stories stay out of the sidebar, where the Choices catalog page shows
 * the block, but they still run as tests on every change. The default trigger
 * is the more button, and the last item is not available.
 */
const meta = {
  title: 'Blocks/Menu',
  component: Menu,
  args: {
    trigger: <IconButton icon="more" label={samples['ro-RO'].more} />,
    items: samples['ro-RO'].recipeItems,
    onAction: fn(),
  },
  tags: ['!dev'],
  parameters: { controls: { exclude: ['trigger'] } },
  render: (args, context) => {
    const sample = sampleFor(samples, context);
    return (
      <Inset>
        <Menu
          {...args}
          trigger={<IconButton icon="more" label={sample.more} />}
          items={sample.recipeItems}
        />
      </Inset>
    );
  },
} satisfies Meta<typeof Menu>;

export default meta;

type Story = StoryObj<typeof meta>;

function triggerOf(canvasElement: HTMLElement) {
  return within(canvasElement).getByRole('button');
}

async function openMenu(canvasElement: HTMLElement) {
  await userEvent.click(triggerOf(canvasElement));
  return screen.findByRole('menu');
}

export const Closed: Story = {
  play: async ({ canvasElement }) => {
    const trigger = triggerOf(canvasElement);
    await expect(trigger).toHaveAccessibleName('Mai multe acțiuni');
    await expect(trigger).toHaveAttribute('aria-haspopup', 'true');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(screen.queryByRole('menu')).toBeNull();
  },
};

/**
 * The menu is open, 2 px under its button and lined up with its left edge.
 * The items are the list of Select, 44 px high, with no check, and the button
 * stays pressed while the menu is open.
 */
export const Open: Story = {
  play: async ({ canvasElement }) => {
    const trigger = triggerOf(canvasElement);
    const menu = await openMenu(canvasElement);
    await expect(menu).toHaveAccessibleName('Mai multe acțiuni');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const items = within(menu).getAllByRole('menuitem');
    await expect(items).toHaveLength(4);
    for (const item of items) {
      await expect(item.offsetHeight).toBe(44);
      await expect(item.querySelector('svg')).toBeNull();
    }
    const popover = menu.parentElement as HTMLElement;
    await expect(getComputedStyle(popover).borderColor).toBe(colours.ink);
    await expect(getComputedStyle(popover).borderRadius).toBe('14px');
    await waitFor(() =>
      expect(
        popover.getBoundingClientRect().top -
          trigger.getBoundingClientRect().bottom,
      ).toBe(2),
    );
    await expect(popover.getBoundingClientRect().left).toBe(
      trigger.getBoundingClientRect().left,
    );
    await expect(getComputedStyle(trigger).backgroundColor).toBe(
      colours.paperPressed,
    );
  },
};

/** The item under the pointer is filled with paper-hover. */
export const PointerOverItem: Story = {
  play: async ({ canvasElement }) => {
    const menu = await openMenu(canvasElement);
    const item = within(menu).getByRole('menuitem', { name: 'Tipărește' });
    await userEvent.hover(item);
    await waitFor(() =>
      expect(getComputedStyle(item).backgroundColor).toBe(colours.paperHover),
    );
  },
};

/**
 * Enter opens the menu on its first item, the arrows move the paper-hover
 * fill, skip the item that is not available and wrap round to the top, and
 * Escape closes the menu and gives the focus back to its button.
 */
export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const trigger = triggerOf(canvasElement);
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const menu = await screen.findByRole('menu');
    const first = within(menu).getByRole('menuitem', {
      name: 'Editează rețeta',
    });
    await waitFor(() => expect(first).toHaveFocus());
    await waitFor(() =>
      expect(getComputedStyle(first).backgroundColor).toBe(colours.paperHover),
    );
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(
      within(menu).getByRole('menuitem', {
        name: 'Copiază legătura către rețetă',
      }),
    ).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(first).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(args.onAction).not.toHaveBeenCalled();
  },
};

export const Choosing: Story = {
  play: async ({ canvasElement, args }) => {
    const menu = await openMenu(canvasElement);
    await userEvent.click(
      within(menu).getByRole('menuitem', { name: 'Tipărește' }),
    );
    await expect(args.onAction).toHaveBeenCalledWith('print');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  },
};

/**
 * Waits longer than the fast colour fade, so a fill that should not come has
 * had time to show before a check reads the colour.
 */
function waitPastColourFade() {
  return new Promise((resolve) => setTimeout(resolve, 250));
}

/** An item that is not available is grey, gets no fill and does nothing. */
export const ItemNotAvailable: Story = {
  play: async ({ canvasElement, args }) => {
    const menu = await openMenu(canvasElement);
    const item = within(menu).getByRole('menuitem', {
      name: 'Trimite familiei',
    });
    await expect(item).toHaveAttribute('aria-disabled', 'true');
    await expect(getComputedStyle(item).color).toBe(colours.offText);
    await userEvent.hover(item);
    await waitPastColourFade();
    await expect(getComputedStyle(item).backgroundColor).toBe(
      colours.transparent,
    );
    await userEvent.click(item, { pointerEventsCheck: 0 });
    await expect(args.onAction).not.toHaveBeenCalled();
    await expect(screen.getByRole('menu')).toBeVisible();
  },
};

/** The account menu opens from the round button with the initial. */
export const AccountMenu: Story = {
  render: (args, context) => {
    const sample = sampleFor(samples, context);
    return (
      <Inset>
        <Menu
          {...args}
          trigger={<IconButton text={sample.initial} label={sample.account} />}
          items={sample.accountItems}
        />
      </Inset>
    );
  },
  play: async ({ canvasElement, args }) => {
    const menu = await openMenu(canvasElement);
    await expect(menu).toHaveAccessibleName('Contul tău, Ștefan');
    await userEvent.click(
      within(menu).getByRole('menuitem', { name: 'Ieși din cont' }),
    );
    await expect(args.onAction).toHaveBeenCalledWith('sign-out');
  },
};

/** A pill Button opens the menu as well. */
export const PillTrigger: Story = {
  render: (args, context) => {
    const sample = sampleFor(samples, context);
    return (
      <Inset>
        <Menu
          {...args}
          trigger={<Button icon="more">{sample.actions}</Button>}
          items={sample.recipeItems}
        />
      </Inset>
    );
  },
  play: async ({ canvasElement, args }) => {
    const menu = await openMenu(canvasElement);
    await expect(menu).toHaveAccessibleName('Acțiuni');
    await userEvent.click(
      within(menu).getByRole('menuitem', { name: 'Editează rețeta' }),
    );
    await expect(args.onAction).toHaveBeenCalledWith('edit');
  },
};

const boardClasses = {
  page: 'flex flex-col gap-10 p-4 desk:p-8',
  row: 'flex flex-col gap-3 desk:flex-row desk:gap-8',
  rowName: 'w-40 shrink-0 text-label text-grey uppercase desk:pt-3',
  cells: 'flex flex-col gap-6 desk:flex-row desk:gap-10',
  cell: 'flex flex-col gap-1 desk:w-72',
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
      <div>{children}</div>
    </div>
  );
}

/**
 * Every state of the menu, for the catalog page and the picture check. A
 * closed menu is only its button, so the first row shows the two kinds of
 * button that open one. The open list, the fill under the pointer and the
 * grey item only show when a person uses it, so the last row is live.
 */
const board: Story = {
  parameters: { controls: { disable: true } },
  render: (_args, context) => {
    const sample = sampleFor(samples, context);
    const name = sampleFor(boardNames, context);
    const onAction = () => undefined;
    return (
      <div className={boardClasses.page}>
        <BoardRow name={name.rest}>
          <BoardCell name={name.roundButton}>
            <Menu
              trigger={
                <IconButton text={sample.initial} label={sample.account} />
              }
              items={sample.accountItems}
              onAction={onAction}
            />
          </BoardCell>
          <BoardCell name={name.pill}>
            <Menu
              trigger={<Button icon="more">{sample.actions}</Button>}
              items={sample.recipeItems}
              onAction={onAction}
            />
          </BoardCell>
        </BoardRow>
        <BoardRow name={name.tryIt}>
          <BoardCell name={name.tryItHint}>
            <Menu
              trigger={<IconButton icon="more" label={sample.more} />}
              items={sample.recipeItems}
              onAction={onAction}
            />
          </BoardCell>
        </BoardRow>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('button')).toHaveLength(3);
  },
};

/** The board at the phone width. */
export const BoardPhone: Story = {
  ...board,
  globals: { viewport: { value: 'phone' } },
};

/** The board at the desktop width. */
export const BoardDesktop: Story = {
  ...board,
  globals: { viewport: { value: 'desktop' } },
};
