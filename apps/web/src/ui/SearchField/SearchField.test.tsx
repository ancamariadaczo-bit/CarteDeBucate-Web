import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it } from 'vitest';
import * as stories from './SearchField.stories';

const { Empty } = composeStories(stories);

function clearButton() {
  return screen.queryByRole('button', { name: 'Șterge căutarea' });
}

describe('SearchField', () => {
  it('is spoken by its label', () => {
    render(<Empty />);

    expect(
      screen.getByRole('searchbox', { name: 'Caută rețete' }),
    ).toBeTruthy();
  });

  it('shows the clear button only with text, and the button empties the field', async () => {
    render(<Empty />);
    const input = screen.getByRole('searchbox');

    expect(clearButton()).toBeNull();
    await userEvent.type(input, 'ciorbă');
    const clear = clearButton();
    if (!clear) throw new Error('No clear button.');
    await userEvent.click(clear);

    expect(input).toHaveProperty('value', '');
    expect(clearButton()).toBeNull();
  });
});
