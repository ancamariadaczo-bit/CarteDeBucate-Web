import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heading, type HeadingProps } from './Heading';

/**
 * Sample text for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see
 * the letters and the line breaks.
 */
const samples: Record<HeadingProps['look'], { ro: string; en: string }> = {
  display: {
    ro: 'Ciorbă rădăuțeană cu smântână și usturoi',
    en: 'Rădăuți chicken soup with sour cream and garlic',
  },
  title: {
    ro: 'Feluri principale și garnituri',
    en: 'Main courses and side dishes',
  },
  heading: {
    ro: 'Ingrediente pentru umplutură',
    en: 'Ingredients for the filling',
  },
};

function sample(look: HeadingProps['look'], locale: unknown) {
  return samples[look][locale === 'en-US' ? 'en' : 'ro'];
}

const looks = [
  { look: 'display', level: 1 },
  { look: 'title', level: 2 },
  { look: 'heading', level: 3 },
] as const;

const meta = {
  title: 'Blocks/Heading',
  tags: ['!dev'],
  component: Heading,
  render: (args, { globals }) => (
    <Heading {...args}>{sample(args.look, globals.locale)}</Heading>
  ),
} satisfies Meta<typeof Heading>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Display: Story = {
  args: { level: 1, look: 'display', children: samples.display.ro },
};

export const Title: Story = {
  args: { level: 2, look: 'title', children: samples.title.ro },
};

export const SectionHeading: Story = {
  name: 'Heading',
  args: { level: 3, look: 'heading', children: samples.heading.ro },
};

/**
 * Every look on one board, for the picture check. The label on the left names
 * the look and its level; on a phone it sits above the heading instead.
 */
const board: Story = {
  args: Display.args,
  parameters: { controls: { disable: true } },
  render: (_args, { globals }) => (
    <div className="flex flex-col gap-8 p-4">
      {looks.map(({ look, level }) => (
        <div
          key={look}
          className="flex flex-col gap-2 desk:flex-row desk:items-baseline desk:gap-8"
        >
          <p className="w-40 shrink-0 text-label text-grey uppercase">
            {look} · h{level}
          </p>
          <Heading level={level} look={look}>
            {sample(look, globals.locale)}
          </Heading>
        </div>
      ))}
    </div>
  ),
};

export const BoardPhone: Story = {
  ...board,
  globals: { viewport: { value: 'phone' } },
};

export const BoardDesktop: Story = {
  ...board,
  globals: { viewport: { value: 'desktop' } },
};
