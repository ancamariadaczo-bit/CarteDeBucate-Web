import { composeStories } from '@storybook/react-vite';
import { act, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import * as stories from './App.stories';
import { showSavedMessage } from './ui';

const { Empty } = composeStories(stories);

test('renders nothing of its own yet', () => {
  const { container } = render(<Empty />);

  expect(container.innerHTML).toBe('');
});

test('places the saved message region, so any screen can show one', () => {
  render(<Empty />);

  act(() => {
    showSavedMessage({ text: 'Rețeta a fost salvată' });
  });

  expect(
    screen.getByRole('alertdialog', { name: 'Rețeta a fost salvată' }),
  ).toBeDefined();
});
