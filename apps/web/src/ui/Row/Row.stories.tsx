import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Heading, Row, type RowProps, Text } from '..';

/**
 * Sample words for the stories only. The app takes its words from the
 * translations, never from here. The Romanian words use ă â î ș ț and are
 * longer, so we can see how a wrapping row flows onto the next line.
 */
const samples = {
  'ro-RO': {
    chips: ['Supe', 'Ciorbe', 'Deserturi'],
    manyChips: [
      'Supe',
      'Ciorbe',
      'Mâncăruri gătite',
      'Salate',
      'Aperitive',
      'Prăjituri de casă',
      'Băuturi',
      'Murături și conserve',
    ],
    title: 'Ciorbe',
    count: '12 rețete',
    center: 'Centrat',
    baseline: 'Pe linia de bază',
    wrap: 'Trece pe rândul următor',
    gaps: 'Spații',
    phone: 'Telefon',
    desktop: 'Calculator',
  },
  'en-US': {
    chips: ['Soups', 'Sour soups', 'Desserts'],
    manyChips: [
      'Soups',
      'Sour soups',
      'Cooked dishes',
      'Salads',
      'Starters',
      'Home-made cakes',
      'Drinks',
      'Pickles and preserves',
    ],
    title: 'Sour soups',
    count: '12 recipes',
    center: 'Centred',
    baseline: 'On the baseline',
    wrap: 'Flows onto the next line',
    gaps: 'Gaps',
    phone: 'Phone',
    desktop: 'Desktop',
  },
};

type Sample = (typeof samples)['ro-RO'];

function sampleFor({ globals }: StoryContext) {
  return globals.locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}

const everyGap: RowProps['gap'][] = [1, 2, 3, 4, 6, 8, 11, 14];

/** The spacing unit of the design: a gap step of 1 is 4 px. */
const unitInPixels = 4;

/** A framed word, so the space between the items of a row is easy to see. */
const sampleChipClasses =
  'rounded-pill border border-line px-3.5 py-2 text-body text-ink whitespace-nowrap';

function Chips({ words }: { words: string[] }) {
  return words.map((word) => (
    <span key={word} className={sampleChipClasses}>
      {word}
    </span>
  ));
}

function rowsIn(canvasElement: HTMLElement) {
  return [...canvasElement.querySelectorAll<HTMLElement>('[data-gap]')].map(
    (wrapper) => ({
      gap: Number(wrapper.dataset.gap),
      items: [...(wrapper.firstElementChild as HTMLElement).children].map(
        (item) => item.getBoundingClientRect(),
      ),
    }),
  );
}

/**
 * Checks, in the browser, that items next to each other on the same line sit
 * exactly the row's gap apart. Each row sits in a wrapper that names the gap
 * it was given, because Row itself takes no other props.
 */
async function expectGapsMatch(canvasElement: HTMLElement) {
  const rows = rowsIn(canvasElement);
  await expect(rows.length).toBeGreaterThan(0);
  for (const { gap, items } of rows) {
    for (let index = 1; index < items.length; index++) {
      const before = items[index - 1] as DOMRect;
      const after = items[index] as DOMRect;
      if (after.left > before.left) {
        await expect(after.left - before.right).toBe(gap * unitInPixels);
      }
    }
  }
}

function centre(box: DOMRect) {
  return box.top + box.height / 2;
}

/**
 * The stories stay out of the sidebar but still run as tests on every change.
 */
const meta = {
  title: 'Blocks/Row',
  component: Row,
  args: { gap: 2, children: null },
  argTypes: { gap: { control: 'select', options: everyGap } },
  parameters: { layout: 'padded' },
  tags: ['!dev'],
  render: (args, context) => (
    <div data-gap={args.gap}>
      <Row {...args}>
        <Chips words={sampleFor(context).chips} />
      </Row>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectGapsMatch(canvasElement);
    const [row] = rowsIn(canvasElement);
    const [first, ...rest] = row?.items ?? [];
    for (const item of rest) {
      await expect(item.top).toBe(first?.top);
    }
  },
} satisfies Meta<typeof Row>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

function TitleAndCount({ text }: { text: Sample }) {
  return (
    <>
      <Heading level={2} look="title">
        {text.title}
      </Heading>
      <Text look="small" tone="grey">
        {text.count}
      </Text>
    </>
  );
}

/**
 * A title beside a small count with no align given: their middles line up,
 * which only shows when the items differ in height.
 */
export const CentredByDefault: Story = {
  args: { gap: 3 },
  render: (args, context) => (
    <div data-gap={args.gap}>
      <Row {...args}>
        <TitleAndCount text={sampleFor(context)} />
      </Row>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectGapsMatch(canvasElement);
    const [title, count] = rowsIn(canvasElement)[0]?.items ?? [];
    await expect(
      Math.abs(centre(count as DOMRect) - centre(title as DOMRect)),
    ).toBeLessThan(1);
  },
};

/**
 * More chips than a narrow column holds, with no wrap given: they stay on one
 * line and run past the column's edge.
 */
export const OneLineByDefault: Story = {
  render: (args, context) => (
    <div data-gap={args.gap} className="max-w-80">
      <Row {...args}>
        <Chips words={sampleFor(context).manyChips} />
      </Row>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectGapsMatch(canvasElement);
    const wrapper = canvasElement.querySelector('[data-gap]') as HTMLElement;
    const items = rowsIn(canvasElement)[0]?.items ?? [];
    await expect(new Set(items.map((item) => item.top)).size).toBe(1);
    await expect(items.at(-1)?.right).toBeGreaterThan(
      wrapper.getBoundingClientRect().right,
    );
  },
};

/**
 * A title beside a count in a smaller size: on the baseline their letters sit
 * on one line, where centring would let the small text float.
 */
export const AlignBaseline: Story = {
  args: { gap: 3, align: 'baseline' },
  render: (args, context) => (
    <div data-gap={args.gap}>
      <Row {...args}>
        <TitleAndCount text={sampleFor(context)} />
      </Row>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectGapsMatch(canvasElement);
    const row = canvasElement.querySelector('[data-gap] > div') as HTMLElement;
    await expect(getComputedStyle(row).alignItems).toBe('baseline');
    const [title, count] = rowsIn(canvasElement)[0]?.items ?? [];
    await expect(centre(count as DOMRect)).not.toBe(centre(title as DOMRect));
  },
};

/** More chips than fit in a narrow column, so they flow onto more lines. */
export const Wrap: Story = {
  args: { wrap: true },
  render: (args, context) => (
    <div data-gap={args.gap} className="max-w-80">
      <Row {...args}>
        <Chips words={sampleFor(context).manyChips} />
      </Row>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectGapsMatch(canvasElement);
    const wrapper = canvasElement.querySelector('[data-gap]') as HTMLElement;
    const right = wrapper.getBoundingClientRect().right;
    const items = rowsIn(canvasElement)[0]?.items ?? [];
    const lineTops = new Set(items.map((item) => item.top));
    await expect(lineTops.size).toBeGreaterThan(1);
    for (const item of items) {
      await expect(item.right).toBeLessThanOrEqual(right);
    }
  },
};

const boardLabelClasses = 'text-label text-grey uppercase';

function Board({ title, text }: { title: string; text: Sample }) {
  return (
    <div className="flex flex-col gap-6">
      <p className={boardLabelClasses}>{title}</p>
      <div className="flex flex-col gap-2">
        <p className="text-small text-grey">{text.center}</p>
        <div data-gap={2}>
          <Row gap={2}>
            <Chips words={text.chips} />
          </Row>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-small text-grey">{text.baseline}</p>
        <div data-gap={3}>
          <Row gap={3} align="baseline">
            <TitleAndCount text={text} />
          </Row>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-small text-grey">{text.wrap}</p>
        <div data-gap={2}>
          <Row gap={2} wrap>
            <Chips words={text.manyChips} />
          </Row>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-small text-grey">{text.gaps}</p>
        {everyGap.map((gap) => (
          <div key={gap} className="flex items-center gap-4">
            <p className="w-12 text-small text-grey">{`${String(gap * unitInPixels)} px`}</p>
            <div data-gap={gap}>
              <Row gap={gap}>
                <Chips words={text.chips.slice(0, 2)} />
              </Row>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Row has no states of its own, so the board shows its three ways of laying
 * out items and every gap step, at phone width and at desktop width. Only the
 * wrapping row looks different: it takes more lines in the phone column.
 */
export const AllStates: Story = {
  parameters: { layout: 'fullscreen' },
  render: (_args, context) => {
    const text = sampleFor(context);
    return (
      <div className="flex items-start gap-11 p-6">
        <div className="w-97.5">
          <Board title={text.phone} text={text} />
        </div>
        <div className="w-320">
          <Board title={text.desktop} text={text} />
        </div>
      </div>
    );
  },
  play: ({ canvasElement }) => expectGapsMatch(canvasElement),
};
