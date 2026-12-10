import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text, type TextProps } from '../index';

/**
 * These example sentences are only for Storybook. In the app, each screen passes its own translated text.
 * The Romanian sentence has long words and the letters ă, â, î, ș and ț, so we can see how the lines wrap.
 */
const samples = {
  'ro-RO':
    'Încălziți uleiul într-o tigaie adâncă, adăugați ceapa tăiată mărunt și amestecați până devine aurie și parfumată.',
  'en-US':
    'Heat the oil in a deep frying pan, add the finely chopped onion and stir until it turns golden and fragrant.',
};

function sample(locale: unknown): string {
  return locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}

const meta = {
  title: 'Blocks/Text',
  tags: ['!dev'],
  component: Text,
  args: { look: 'body', children: '' },
  render: (args, { globals }) => (
    <Text {...args}>{sample(globals.locale)}</Text>
  ),
} satisfies Meta<typeof Text>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Body: Story = {};

export const BodyGrey: Story = { args: { tone: 'grey' } };

export const Small: Story = { args: { look: 'small' } };

export const SmallGrey: Story = { args: { look: 'small', tone: 'grey' } };

export const Reading: Story = { args: { look: 'reading' } };

export const ReadingGrey: Story = { args: { look: 'reading', tone: 'grey' } };

const looks: TextProps['look'][] = ['body', 'small', 'reading'];
const tones: NonNullable<TextProps['tone']>[] = ['ink', 'grey'];

/**
 * The board shows every look and tone twice: at phone width (390 px) and at desktop width (1280 px).
 */
const widthClasses = ['w-97.5', 'w-320'];

export const Board: Story = {
  parameters: { layout: 'fullscreen' },
  render: (_args, { globals }) => (
    <div className="flex flex-col gap-8 p-6">
      {widthClasses.map((width) => (
        <div key={width} className={`flex flex-col gap-4 ${width}`}>
          {looks.flatMap((look) =>
            tones.map((tone) => (
              <Text key={`${look}-${tone}`} look={look} tone={tone}>
                {sample(globals.locale)}
              </Text>
            )),
          )}
        </div>
      ))}
    </div>
  ),
};
