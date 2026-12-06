import type { Meta, StoryObj } from '@storybook/react-vite';
import { StyleGuide } from './StyleGuide';

const meta = {
  title: 'Foundations/Style guide',
  component: StyleGuide,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof StyleGuide>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
