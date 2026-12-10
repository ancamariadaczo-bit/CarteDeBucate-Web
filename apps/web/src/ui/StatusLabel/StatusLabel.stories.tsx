import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusLabel } from './StatusLabel';

const meta = {
  title: 'Blocks/StatusLabel',
  tags: ['!dev'],
  component: StatusLabel,
} satisfies Meta<typeof StatusLabel>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * These example words are only used in Storybook. In the app, every word a
 * user sees comes from the translations. The six words here are the recipe
 * statuses the app has today, in Romanian and in English.
 */
const samples = {
  'ro-RO': [
    'Salvată',
    'De încercat',
    'Încercată',
    'Favorită',
    'Necesită modificări',
    'Nu mai repet',
  ],
  'en-US': [
    'Saved',
    'To try',
    'Tried',
    'Favourite',
    'Needs changes',
    'Not again',
  ],
} as const;

function samplesFor(locale: unknown) {
  return locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}

export const Rest: Story = {
  args: { children: 'De încercat' },
  render: (_args, { globals }) => (
    <StatusLabel>{samplesFor(globals.locale)[1]}</StatusLabel>
  ),
};

const board: Story = {
  args: { children: 'De încercat' },
  render: (_args, { globals }) => (
    <ul className="flex flex-col gap-3">
      {samplesFor(globals.locale).map((status) => (
        <li key={status}>
          <StatusLabel>{status}</StatusLabel>
        </li>
      ))}
    </ul>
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
