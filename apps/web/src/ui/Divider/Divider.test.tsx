import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import * as stories from './Divider.stories';

const { Structure, Row, AllKinds } = composeStories(stories);

test.each([
  ['structure', Structure],
  ['row', Row],
])('the %s line is a separator for screen readers', (_kind, Story) => {
  render(<Story />);

  expect(screen.getAllByRole('separator')).toHaveLength(1);
});

test('the board shows both kinds at both widths', () => {
  render(<AllKinds />);

  expect(screen.getAllByRole('separator')).toHaveLength(6);
});
