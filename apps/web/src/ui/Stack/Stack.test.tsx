import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import * as stories from './Stack.stories';

const { Default } = composeStories(stories);

test('shows its children in order', () => {
  render(<Default />);

  const lines = screen.getAllByText(/./, { selector: 'p' });
  expect(lines.map((line) => line.textContent)).toEqual([
    '2 linguri de ulei de măsline extravirgin',
    'o legătură de pătrunjel și mărar tocate',
    'brânză sărată de burduf, rasă mărunt',
  ]);
});
