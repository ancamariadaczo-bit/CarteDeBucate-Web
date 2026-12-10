import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { useState } from 'react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { SearchField } from '..';
import * as stories from './SearchField.stories';

const { Empty, LabelHidden } = composeStories(stories);

function ControlledSearch({ onSubmit }: { onSubmit?: (text: string) => void }) {
  const [text, setText] = useState('');
  return (
    <SearchField
      label="Caută rețete"
      clearLabel="Șterge căutarea"
      value={text}
      onChange={setText}
      onSubmit={onSubmit}
    />
  );
}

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

  it('is still spoken by its label when the label is hidden', () => {
    render(<LabelHidden />);

    expect(
      screen.getByRole('searchbox', { name: 'Caută rețete' }),
    ).toBeTruthy();
    expect(screen.queryByText('Caută rețete')).toBeNull();
  });

  it('shows the clear button only once something is typed', async () => {
    render(<ControlledSearch />);

    expect(clearButton()).toBeNull();
    await userEvent.type(screen.getByRole('searchbox'), 'ciorbă');
    expect(clearButton()).toBeTruthy();
  });

  it('empties the field when the clear button is pressed', async () => {
    render(<ControlledSearch />);
    const input = screen.getByRole('searchbox');

    await userEvent.type(input, 'ciorbă');
    const clear = clearButton();
    if (!clear) throw new Error('No clear button.');
    await userEvent.click(clear);

    expect(input).toHaveProperty('value', '');
    expect(clearButton()).toBeNull();
  });

  it('empties the field on Escape', async () => {
    render(<ControlledSearch />);
    const input = screen.getByRole('searchbox');

    await userEvent.type(input, 'ciorbă{Escape}');

    expect(input).toHaveProperty('value', '');
  });

  it('sends the text on Enter', async () => {
    const onSubmit = vi.fn();
    render(<ControlledSearch onSubmit={onSubmit} />);

    await userEvent.type(screen.getByRole('searchbox'), 'ciorbă{Enter}');

    expect(onSubmit).toHaveBeenCalledWith('ciorbă');
  });
});
