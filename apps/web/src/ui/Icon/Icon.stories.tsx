import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Icon, type IconProps } from './Icon';
import { icons, type IconName } from './icons';

const iconNames = Object.keys(icons) as IconName[];
const sizes = [16, 18, 20, 22, 28] as const satisfies IconProps['size'][];

const boardClasses = {
  board: 'flex flex-col gap-3 p-6 text-ink',
  row: 'flex items-center gap-4',
  name: 'w-28 text-small text-grey',
};

function IconBoard() {
  return (
    <div className={boardClasses.board}>
      {iconNames.map((name) => (
        <div key={name} className={boardClasses.row}>
          <span className={boardClasses.name}>{name}</span>
          {sizes.map((size) => (
            <Icon key={size} name={name} size={size} />
          ))}
        </div>
      ))}
    </div>
  );
}

const meta = {
  title: 'Blocks/Icon',
  tags: ['!dev'],
  component: Icon,
  argTypes: {
    name: { control: 'select', options: iconNames },
    size: { control: 'select', options: sizes },
  },
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { name: 'plus', size: 20 },
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector('svg');
    await expect(icon?.getBoundingClientRect().width).toBe(20);
    await expect(icon?.getBoundingClientRect().height).toBe(20);
  },
};

/** Every icon at every size, for the picture check. */
const board: Story = {
  args: Default.args,
  render: () => <IconBoard />,
  play: async ({ canvasElement }) => {
    const rows = Array.from(
      canvasElement.querySelectorAll(':scope > div > div'),
    );
    await expect(rows).toHaveLength(iconNames.length);
    for (const row of rows) {
      const widths = Array.from(row.querySelectorAll('svg')).map(
        (icon) => icon.getBoundingClientRect().width,
      );
      await expect(widths).toEqual([...sizes]);
    }
  },
};

export const BoardPhone: Story = {
  ...board,
  globals: { viewport: { value: 'phone' } },
};

export const BoardDesktop: Story = {
  ...board,
  globals: { viewport: { value: 'desktop' } },
};
