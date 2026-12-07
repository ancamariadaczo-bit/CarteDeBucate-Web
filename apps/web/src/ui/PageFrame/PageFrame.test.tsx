import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import * as stories from './PageFrame.stories';

const { Default } = composeStories(stories);

test('shows the page content inside the frame', () => {
  render(<Default />);

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Ciorbă rădăuțeană cu smântână și usturoi',
    }),
  ).toBeDefined();
});
