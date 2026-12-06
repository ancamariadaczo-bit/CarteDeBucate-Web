import type { Meta, StoryObj } from '@storybook/react-vite';
import { Placeholder } from './Placeholder';

const meta = {
  component: Placeholder,
} satisfies Meta<typeof Placeholder>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Story arguments are sample data in Storybook, not app text. */
export const Default: Story = {
  args: { label: 'Example text' },
};
