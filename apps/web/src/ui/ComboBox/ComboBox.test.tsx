import { composeStories } from '@storybook/react-vite';
import { render, screen, within } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { ComboBox } from '..';
import * as stories from './ComboBox.stories';

const { Empty, Mistake } = composeStories(stories);
const { BoardDesktop } = composeStories(stories, {
  initialGlobals: { locale: 'en-US' },
});

const items = [
  { id: 'onion', text: 'Ceapă' },
  { id: 'garlic', text: 'Usturoi' },
  { id: 'polenta', text: 'Mămăligă' },
];

function renderComboBox(onChange = vi.fn()) {
  render(
    <ComboBox
      label="Ingredient"
      items={items}
      emptyText="Niciun ingredient nu se potrivește"
      onChange={onChange}
    />,
  );
  return onChange;
}

function optionNames() {
  return within(screen.getByRole('listbox'))
    .getAllByRole('option')
    .map((option) => option.textContent);
}

describe('ComboBox', () => {
  it('is spoken by its label', () => {
    render(<Empty />);

    expect(screen.getByRole('combobox', { name: 'Ingredient' })).toBeTruthy();
  });

  it('filters the items by what was typed, ignoring case and accents', async () => {
    renderComboBox();

    await userEvent.type(screen.getByRole('combobox'), 'mama');

    expect(optionNames()).toEqual(['Mămăligă']);
  });

  it('writes the matching letters apart, so they can be marked', async () => {
    renderComboBox();

    await userEvent.type(screen.getByRole('combobox'), 'stur');
    const option = within(screen.getByRole('listbox')).getByRole('option');

    expect(within(option).getByText('stur').className).toBe('font-medium');
  });

  it('shows emptyText when nothing matches', async () => {
    renderComboBox();

    await userEvent.type(screen.getByRole('combobox'), 'xyz');

    expect(
      within(screen.getByRole('listbox')).getByText(
        'Niciun ingredient nu se potrivește',
      ),
    ).toBeTruthy();
    expect(optionNames()).toEqual(['Niciun ingredient nu se potrivește']);
  });

  it('reports the id of the item picked with the keyboard', async () => {
    const onChange = renderComboBox();
    const input = screen.getByRole('combobox');

    await userEvent.type(input, 'u');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith('garlic');
    expect(input).toHaveProperty('value', 'Usturoi');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('reports null when the box is emptied after a choice', async () => {
    const onChange = vi.fn();
    render(
      <ComboBox
        label="Ingredient"
        items={items}
        emptyText="Nimic"
        value="garlic"
        onChange={onChange}
      />,
    );

    await userEvent.clear(screen.getByRole('combobox'));
    await userEvent.tab();

    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('filters on text a screen controls and reports each change', async () => {
    const onInputChange = vi.fn();
    const { rerender } = render(
      <ComboBox
        label="Ingredient"
        items={items}
        emptyText="Nimic"
        inputValue=""
        onInputChange={onInputChange}
      />,
    );

    await userEvent.type(screen.getByRole('combobox'), 'c');
    expect(onInputChange).toHaveBeenLastCalledWith('c');

    rerender(
      <ComboBox
        label="Ingredient"
        items={items}
        emptyText="Nimic"
        inputValue="ust"
        onInputChange={onInputChange}
      />,
    );

    expect(screen.getByRole('combobox')).toHaveProperty('value', 'ust');
    expect(optionNames()).toEqual(['Usturoi']);
  });

  it('opens the whole list with the chevron, unmarked', async () => {
    render(
      <ComboBox
        label="Ingredient"
        items={items}
        emptyText="Nimic"
        value="garlic"
      />,
    );

    await userEvent.click(screen.getByRole('button'));

    expect(optionNames()).toEqual(['Ceapă', 'Usturoi', 'Mămăligă']);
    expect(
      screen.getByRole('listbox').querySelector('.font-medium'),
    ).toBeNull();
  });

  it('marks the field as a mistake and names its message', () => {
    render(<Mistake />);
    const input = screen.getByRole('combobox');

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText('Alege un ingredient din listă.')).toBeTruthy();
  });

  it('shows every state on the board', () => {
    render(<BoardDesktop />);

    expect(screen.getAllByRole('combobox')).toHaveLength(6);
    expect(screen.getByText('Not available')).toBeTruthy();
  });
});
