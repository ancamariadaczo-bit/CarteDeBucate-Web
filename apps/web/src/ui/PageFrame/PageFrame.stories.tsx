import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Divider, Heading, PageFrame, Text } from '..';

/**
 * Sample words for the stories only. The app takes its words from the
 * translations, never from here. The Romanian text uses ă â î ș ț and long
 * words, so we can see how the lines wrap inside the frame.
 */
const samples = {
  'ro-RO': {
    title: 'Ciorbă rădăuțeană cu smântână și usturoi',
    text: 'Încălziți uleiul într-o tigaie adâncă, adăugați ceapa tăiată mărunt și amestecați până devine aurie și parfumată. Turnați supa de pui strecurată, lăsați să fiarbă încet un sfert de oră, apoi dregeți cu smântâna bătută cu gălbenușurile și usturoiul pisat.',
  },
  'en-US': {
    title: 'Rădăuți chicken soup with sour cream and garlic',
    text: 'Heat the oil in a deep frying pan, add the finely chopped onion and stir until it turns golden and fragrant. Pour in the strained chicken stock, let it simmer gently for a quarter of an hour, then thicken it with the sour cream beaten with the egg yolks and the crushed garlic.',
  },
};

function sampleFor({ globals }: StoryContext) {
  return globals.locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}

/** The design's numbers, in pixels: the width where desktop starts, the widest frame and the side padding. */
const deskFrom = 900;
const widestFrame = 1200;
const phonePadding = 16;
const desktopPadding = 56;

/**
 * Measures the frame against the width of the story's window, so the same
 * check holds at phone width, at desktop width and at any width in between.
 */
async function expectFrameFitsWindow(canvasElement: HTMLElement) {
  const frame = canvasElement.firstElementChild as HTMLElement;
  const windowWidth = document.documentElement.clientWidth;
  const expectedWidth = Math.min(windowWidth, widestFrame);
  const expectedPadding =
    windowWidth >= deskFrom ? desktopPadding : phonePadding;
  const box = frame.getBoundingClientRect();
  const style = getComputedStyle(frame);

  await expect(box.width).toBe(expectedWidth);
  await expect(box.left).toBe((windowWidth - expectedWidth) / 2);
  await expect(style.paddingLeft).toBe(`${String(expectedPadding)}px`);
  await expect(style.paddingRight).toBe(`${String(expectedPadding)}px`);
}

const meta = {
  title: 'Blocks/PageFrame',
  tags: ['!dev'],
  component: PageFrame,
  args: { children: null },
  parameters: { layout: 'fullscreen' },
  render: (_args, context) => {
    const text = sampleFor(context);
    return (
      <PageFrame>
        <div className="flex flex-col gap-4 py-6">
          <Heading level={1} look="title">
            {text.title}
          </Heading>
          <Divider kind="structure" />
          <Text look="reading">{text.text}</Text>
        </div>
      </PageFrame>
    );
  },
  play: ({ canvasElement }) => expectFrameFitsWindow(canvasElement),
} satisfies Meta<typeof PageFrame>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/**
 * PageFrame has one state, so the board is the frame itself at phone width and
 * at desktop width. At desktop width the 1280 px window is wider than the
 * 1200 px frame, so a margin of paper shows on each side.
 */
export const BoardPhone: Story = {
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.clientWidth).toBeLessThan(deskFrom);
    await expectFrameFitsWindow(canvasElement);
  },
};

export const BoardDesktop: Story = {
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.clientWidth).toBeGreaterThan(
      widestFrame,
    );
    await expectFrameFitsWindow(canvasElement);
  },
};
