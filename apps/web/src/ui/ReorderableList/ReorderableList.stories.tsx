import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { sampleFor } from '../storySamples';
import {
  ReorderableList,
  type ReorderableItem,
  type ReorderableListProps,
} from './ReorderableList';

/**
 * Sample text for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see the
 * letters and how a long line is cut.
 */
const samples = {
  'ro-RO': {
    label: 'Ingrediente',
    rows: [
      '6 pulpe de pui',
      '2 cepe mari',
      '500 g roșii pasate',
      '3 căței de usturoi',
    ],
    long: 'Două lingurițe de boia dulce afumată, cernută înainte să o adaugi în tigaie',
    board: {
      rest: 'În repaus',
      longRow: 'Rând lung',
      tryIt: 'Încearcă',
      tryItHint:
        'Trage de mâner, sau apasă Tab până la mâner, Enter, săgețile și din nou Enter.',
    },
  },
  'en-US': {
    label: 'Ingredients',
    rows: [
      '6 chicken thighs',
      '2 large onions',
      '500 g passata',
      '3 garlic cloves',
    ],
    long: 'Two teaspoons of sweet smoked paprika, sifted before you add it to the pan',
    board: {
      rest: 'At rest',
      longRow: 'Long row',
      tryIt: 'Try it',
      tryItHint:
        'Drag the grip, or Tab to the grip, press Enter, the arrow keys and Enter again.',
    },
  },
};

function itemsOf(rows: string[]): ReorderableItem[] {
  return rows.map((text, index) => ({ id: `row-${String(index)}`, text }));
}

/** Colours as the browser reports them, for the look checks below. */
const colours = {
  ink: 'rgb(17, 17, 17)',
  paperHover: 'rgb(243, 243, 243)',
  paperPressed: 'rgb(228, 228, 228)',
  tint: 'rgb(237, 237, 237)',
  offText: 'rgb(138, 138, 138)',
};

/**
 * A screen draws its own field in each row. The stories draw a box in the
 * field's look, as the design board does, so only the list is under test.
 */
const sampleFieldClasses = {
  box: 'flex items-center h-field px-3.5 rounded-field border border-ink bg-paper text-field text-ink',
  text: 'truncate',
};

function renderSampleField(item: ReorderableItem) {
  return (
    <span className={sampleFieldClasses.box}>
      <span className={sampleFieldClasses.text}>{item.text}</span>
    </span>
  );
}

/** Holds the order, as a screen does, so a moved row stays where it landed. */
function ListWithOrder({
  rows,
  label,
  onReorder,
}: {
  rows: string[];
  label: string;
  onReorder: (ids: string[]) => void;
}) {
  const [items, setItems] = useState(() => itemsOf(rows));
  return (
    <ReorderableList
      label={label}
      items={items}
      renderItem={renderSampleField}
      onReorder={(ids) => {
        onReorder(ids);
        setItems(ids.flatMap((id) => items.filter((item) => item.id === id)));
      }}
    />
  );
}

const meta = {
  title: 'Blocks/ReorderableList',
  component: ReorderableList,
  args: {
    label: samples['ro-RO'].label,
    items: itemsOf(samples['ro-RO'].rows),
    renderItem: renderSampleField,
    onReorder: fn(),
  },
  render: (args, context) => {
    const sample = sampleFor(samples, context);
    return (
      <div className={storyFrameClasses}>
        <ListWithOrder
          rows={sample.rows}
          label={sample.label}
          onReorder={args.onReorder}
        />
      </div>
    );
  },
  tags: ['!dev'],
} satisfies Meta<ReorderableListProps<ReorderableItem>>;

export default meta;

type Story = StoryObj<typeof meta>;

const storyFrameClasses = 'w-full max-w-96';

function grips(canvasElement: HTMLElement) {
  return within(canvasElement).getAllByRole('button', { name: /^Glisați/ });
}

/** The grey block that keeps the carried row's old place. */
function oldPlace(canvasElement: HTMLElement) {
  return canvasElement.querySelector(
    '[data-dragging] span[aria-hidden="true"]',
  );
}

/**
 * Picks up the first row with the keyboard and moves it one place down. Each
 * key waits for React Aria to move the focus, as a person would.
 */
async function carryFirstRowDown() {
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  await waitFor(() =>
    expect(document.activeElement).toHaveAccessibleName(
      'Inserați între 6 pulpe de pui și 2 cepe mari',
    ),
  );
  await userEvent.keyboard('{ArrowDown}');
  await waitFor(() =>
    expect(document.activeElement).toHaveAccessibleName(
      'Inserați între 2 cepe mari și 500 g roșii pasate',
    ),
  );
}

/** The line that shows where the carried row will land. */
function dropLine(canvasElement: HTMLElement) {
  return canvasElement.querySelector('[data-drop-target] [aria-hidden="true"]');
}

export const AtRest: Story = {
  play: async ({ canvasElement }) => {
    const [first, second] = grips(canvasElement);
    if (!first || !second) throw new Error('No grips.');
    await expect(first).toHaveAccessibleName('Glisați 6 pulpe de pui');
    await expect(first).toHaveAttribute('draggable', 'true');
    await expect(first.closest('[role="row"]')).not.toHaveAttribute(
      'draggable',
    );
    await expect(first.getBoundingClientRect().width).toBe(44);
    await expect(first.getBoundingClientRect().height).toBe(44);
    const field =
      within(canvasElement).getByText('6 pulpe de pui').parentElement;
    if (!field) throw new Error('No field.');
    await expect(
      field.getBoundingClientRect().left - first.getBoundingClientRect().right,
    ).toBe(6);
    const rows = within(canvasElement).getAllByRole('row');
    const [row1, row2] = rows;
    if (!row1 || !row2) throw new Error('No rows.');
    await expect(
      row2.getBoundingClientRect().top - row1.getBoundingClientRect().bottom,
    ).toBe(10);
  },
};

export const PointerOverTheGrip: Story = {
  play: async ({ canvasElement }) => {
    const [first] = grips(canvasElement);
    if (!first) throw new Error('No grip.');
    await userEvent.hover(first);
    await waitFor(() =>
      expect(getComputedStyle(first).backgroundColor).toBe(colours.paperHover),
    );
  },
};

export const FocusOnTheGrip: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    const [first] = grips(canvasElement);
    if (!first) throw new Error('No grip.');
    await expect(first).toHaveFocus();
    await expect(getComputedStyle(first).outlineWidth).toBe('2px');
    await expect(getComputedStyle(first).outlineColor).toBe(colours.ink);
  },
};

/**
 * Picked up with the keyboard and moved one place down: the old place turns
 * grey and the line shows where the row will land. The row stays carried, so
 * a picture of the story shows both.
 */
export const RowCarried: Story = {
  /**
   * React Aria keeps one drag for the whole page, so the row is put back
   * before the next story starts.
   */
  beforeEach: () => () => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
  },
  play: async ({ canvasElement, args }) => {
    await carryFirstRowDown();
    const place = oldPlace(canvasElement);
    if (!(place instanceof HTMLElement)) throw new Error('No old place.');
    await expect(getComputedStyle(place).backgroundColor).toBe(colours.tint);
    await expect(place.getBoundingClientRect().height).toBe(48);
    const content = within(canvasElement).getByText('6 pulpe de pui');
    await expect(
      getComputedStyle(content.parentElement?.parentElement ?? content).opacity,
    ).toBe('0');
    const [first] = grips(canvasElement);
    if (!first) throw new Error('No grip.');
    await expect(getComputedStyle(first).color).toBe(colours.offText);
    const line = dropLine(canvasElement);
    if (!(line instanceof HTMLElement)) throw new Error('No drop line.');
    const stroke = line.children[1];
    if (!stroke) throw new Error('No stroke.');
    await expect(stroke.getBoundingClientRect().height).toBe(2);
    await expect(getComputedStyle(stroke).backgroundColor).toBe(colours.ink);
    await expect(args.onReorder).not.toHaveBeenCalled();
  },
};

/**
 * Dragged with the pointer, the browser shows a picture of the carried row
 * under the pointer: the grip on its pressed grey and the row's words in a
 * field with a 2 px edge. The story starts a drag and checks that picture.
 */
export const CarriedUnderThePointer: Story = {
  play: async ({ canvasElement }) => {
    const [first] = grips(canvasElement);
    if (!first) throw new Error('No grip.');
    const picture: {
      text?: string;
      edge?: string;
      grip?: string;
      width?: number;
    } = {};
    const dataTransfer = new DataTransfer();
    dataTransfer.setDragImage = (node) => {
      const [grip, field] = node.firstElementChild?.children ?? [];
      if (!grip || !field) throw new Error('No carried row.');
      picture.text = field.textContent;
      picture.edge = getComputedStyle(field).borderTopWidth;
      picture.grip = getComputedStyle(grip).backgroundColor;
      picture.width = node.firstElementChild?.getBoundingClientRect().width;
    };
    const row = first.closest('[role="row"]');
    if (!row) throw new Error('No row.');
    first.dispatchEvent(
      new DragEvent('dragstart', { bubbles: true, dataTransfer }),
    );
    first.dispatchEvent(
      new DragEvent('dragend', { bubbles: true, dataTransfer }),
    );
    await expect(picture).toEqual({
      text: '6 pulpe de pui',
      edge: '2px',
      grip: colours.paperPressed,
      width: row.getBoundingClientRect().width,
    });
  },
};

export const MovedByKeyboard: Story = {
  play: async ({ canvasElement, args }) => {
    await carryFirstRowDown();
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(args.onReorder).toHaveBeenCalledWith([
        'row-1',
        'row-0',
        'row-2',
        'row-3',
      ]),
    );
    const rows = within(canvasElement).getAllByRole('row');
    await expect(rows[1]).toHaveTextContent('6 pulpe de pui');
  },
};

/** The arrow keys go from grip to grip, so any row can be picked up. */
export const LastRowMovedToTheTop: Story = {
  play: async ({ canvasElement, args }) => {
    const lastGrip = within(canvasElement).getByRole('button', {
      name: 'Glisați 3 căței de usturoi',
    });
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await expect(lastGrip).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(document.activeElement).toHaveAccessibleName(
        'Inserați după 3 căței de usturoi',
      ),
    );
    for (const place of [
      'Inserați între 500 g roșii pasate și 3 căței de usturoi',
      'Inserați între 2 cepe mari și 500 g roșii pasate',
      'Inserați între 6 pulpe de pui și 2 cepe mari',
      'Inserați înainte de 6 pulpe de pui',
    ]) {
      await userEvent.keyboard('{ArrowUp}');
      await waitFor(() =>
        expect(document.activeElement).toHaveAccessibleName(place),
      );
    }
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(args.onReorder).toHaveBeenCalledWith([
        'row-3',
        'row-0',
        'row-1',
        'row-2',
      ]),
    );
  },
};

export const GivenUpWithEscape: Story = {
  play: async ({ canvasElement, args }) => {
    await carryFirstRowDown();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(oldPlace(canvasElement)).toBeNull());
    await expect(args.onReorder).not.toHaveBeenCalled();
  },
};

const boardClasses = {
  page: 'flex flex-col gap-10 p-4 desk:p-8',
  row: 'flex flex-col gap-3 desk:flex-row desk:gap-8',
  rowName: 'w-40 shrink-0 text-label text-grey uppercase desk:pt-3',
  cell: 'flex flex-col gap-1 w-full desk:w-96',
  cellName: 'text-small text-grey',
};

function BoardRow({
  name,
  hint,
  children,
}: {
  name: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className={boardClasses.row} aria-label={name}>
      <p className={boardClasses.rowName}>{name}</p>
      <div className={boardClasses.cell}>
        {hint && <p className={boardClasses.cellName}>{hint}</p>}
        {children}
      </div>
    </section>
  );
}

/**
 * Every state of the list, for the catalog page and the picture check. Pointer
 * over the grip, focus and a carried row only show while a person points,
 * tabs or drags, so the last row is a live list to try them on; the story
 * RowCarried shows a row held in place.
 */
const board: Story = {
  parameters: { controls: { disable: true } },
  render: (args, context) => {
    const sample = sampleFor(samples, context);
    return (
      <div className={boardClasses.page}>
        <BoardRow name={sample.board.rest}>
          <ReorderableList
            label={sample.label}
            items={itemsOf(sample.rows.slice(0, 3))}
            renderItem={renderSampleField}
            onReorder={args.onReorder}
          />
        </BoardRow>
        <BoardRow name={sample.board.longRow}>
          <ReorderableList
            label={sample.label}
            items={itemsOf([sample.long, ...sample.rows.slice(0, 1)])}
            renderItem={renderSampleField}
            onReorder={args.onReorder}
          />
        </BoardRow>
        <BoardRow name={sample.board.tryIt} hint={sample.board.tryItHint}>
          <ListWithOrder
            rows={sample.rows}
            label={sample.label}
            onReorder={args.onReorder}
          />
        </BoardRow>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('grid')).toHaveLength(3);
    for (const grip of grips(canvasElement)) {
      await expect(grip.getBoundingClientRect().width).toBe(44);
    }
  },
};

/** The board at the phone width, where a long row is cut with an ellipsis. */
export const BoardPhone: Story = {
  ...board,
  globals: { viewport: { value: 'phone' } },
};

/** The board at the desktop width. */
export const BoardDesktop: Story = {
  ...board,
  globals: { viewport: { value: 'desktop' } },
};
