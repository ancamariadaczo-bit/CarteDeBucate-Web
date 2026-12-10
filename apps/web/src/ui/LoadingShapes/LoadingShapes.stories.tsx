import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { LoadingShapes } from '..';

type Sample = {
  label: string;
  sixRows: string;
  threeRows: string;
};

/** Sample words for the stories only. The app takes its words from the translations, never from here. */
const samples: Record<'ro-RO' | 'en-US', Sample> = {
  'ro-RO': {
    label: 'Se încarcă rețetele',
    sixRows: 'Șase rânduri, cât încap de obicei pe ecran',
    threeRows: 'Trei rânduri, pentru o listă scurtă',
  },
  'en-US': {
    label: 'Loading the recipes',
    sixRows: 'Six rows, about what fits on a screen',
    threeRows: 'Three rows, for a short list',
  },
};

function sampleFor({ globals }: StoryContext) {
  return globals.locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}

/** The tint #EDEDED of the shapes and the line #DEDEDE under each row, written the way the browser gives them back. */
const tintInBrowser = 'rgb(237, 237, 237)';
const lineInBrowser = 'rgb(222, 222, 222)';

function rowsIn(canvasElement: HTMLElement) {
  return [
    ...canvasElement.querySelectorAll<HTMLElement>(
      '[aria-busy="true"] > [aria-hidden="true"] > div',
    ),
  ];
}

const meta = {
  title: 'Blocks/LoadingShapes',
  tags: ['!dev'],
  component: LoadingShapes,
  parameters: { layout: 'padded' },
  args: { label: '' },
  render: (args, context) => (
    <LoadingShapes {...args} label={sampleFor(context).label} />
  ),
} satisfies Meta<typeof LoadingShapes>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Six recipe rows, the default. Nothing shows for the first 300 ms; then each
 * row breathes, 120 ms after the one above it.
 */
export const Default: Story = {
  play: async ({ canvasElement, context }) => {
    const wrapper = canvasElement.querySelector('[aria-busy="true"]');
    await expect(wrapper?.textContent).toBe(sampleFor(context).label);
    await expect(rowsIn(canvasElement)).toHaveLength(0);

    await waitFor(() => expect(rowsIn(canvasElement)).toHaveLength(6));
    const rows = rowsIn(canvasElement);
    for (const [index, row] of rows.entries()) {
      const style = getComputedStyle(row);
      await expect(row.getBoundingClientRect().height).toBe(88);
      await expect(style.borderBottomColor).toBe(lineInBrowser);
      await expect(style.animationName).toBe('breathe');
      await expect(style.animationDuration).toBe('1.4s');
      await expect(parseFloat(style.animationDelay) * 1000).toBeCloseTo(
        index * 120,
      );
    }

    const [photo, lines] = [...(rows[0]?.children ?? [])] as HTMLElement[];
    const photoBox = photo?.getBoundingClientRect();
    await expect(photoBox?.width).toBe(60);
    await expect(photoBox?.height).toBe(60);
    await expect(getComputedStyle(photo as HTMLElement).backgroundColor).toBe(
      tintInBrowser,
    );

    const linesBox = lines?.getBoundingClientRect() as DOMRect;
    await expect(linesBox.left - (photoBox?.right ?? 0)).toBe(16);
    const [title, detail] = [...(lines?.children ?? [])] as HTMLElement[];
    const titleBox = title?.getBoundingClientRect() as DOMRect;
    const detailBox = detail?.getBoundingClientRect() as DOMRect;
    await expect(titleBox.height).toBe(16);
    await expect(detailBox.height).toBe(12);
    await expect(detailBox.top - titleBox.bottom).toBe(10);
    await expect(titleBox.width / linesBox.width).toBeCloseTo(0.62, 2);
    await expect(detailBox.width / linesBox.width).toBeCloseTo(0.38, 2);
  },
};

/** A shorter list asks for fewer rows. */
export const ThreeRows: Story = {
  args: { rows: 3 },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(rowsIn(canvasElement)).toHaveLength(3));
  },
};

const boardClasses = {
  page: 'flex flex-col gap-10 p-4 desk:p-8',
  section: 'flex flex-col gap-3',
  name: 'text-small text-grey',
};

/**
 * Both states on one board, for the catalog page and the picture check: the
 * default six rows and a short list of three. The shapes take the full width
 * of their column, so the bars grow with the screen.
 */
const board: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: (_args, context) => {
    const text = sampleFor(context);
    return (
      <div className={boardClasses.page}>
        <section className={boardClasses.section}>
          <p className={boardClasses.name}>{text.sixRows}</p>
          <LoadingShapes label={text.label} />
        </section>
        <section className={boardClasses.section}>
          <p className={boardClasses.name}>{text.threeRows}</p>
          <LoadingShapes label={text.label} rows={3} />
        </section>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(rowsIn(canvasElement)).toHaveLength(9));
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
