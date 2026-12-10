import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import * as stories from './Row.stories';

const { Default } = composeStories(stories);

test('shows its children in order', () => {
  render(<Default />);

  const items = screen.getAllByText(/./, { selector: 'span' });
  expect(items.map((item) => item.textContent)).toEqual([
    'Supe',
    'Ciorbe',
    'Deserturi',
  ]);
});
