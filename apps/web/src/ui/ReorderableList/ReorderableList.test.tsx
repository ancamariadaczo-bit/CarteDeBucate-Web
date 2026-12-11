import { composeStories } from '@storybook/react-vite';
import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { ReorderableList, TextField } from '..';
import * as stories from './ReorderableList.stories';

const { AtRest } = composeStories(stories);
const { BoardDesktop } = composeStories(stories, {
  initialGlobals: { locale: 'en-US' },
});

const steps = [
  { id: 'a', text: 'Taie ceapa' },
  { id: 'b', text: 'Călește carnea' },
  { id: 'c', text: 'Adaugă roșiile' },
];

/** Picks up the row whose grip has keyboard focus and moves it down. */
async function moveDown(places: number) {
  await userEvent.keyboard('{Enter}');
  await waitFor(() => {
    expect(document.activeElement?.getAttribute('aria-roledescription')).toBe(
      'drop indicator',
    );
  });
  for (let place = 0; place < places; place += 1) {
    await userEvent.keyboard('{ArrowDown}');
  }
  await userEvent.keyboard('{Enter}');
}

describe('ReorderableList', () => {
  /** React Aria speaks in English here, because jsdom reports en-US. */
  it('is spoken by its label, and each grip by its row', () => {
    render(<AtRest />);

    expect(screen.getByRole('grid', { name: 'Ingrediente' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Drag 2 cepe mari' }),
    ).toBeTruthy();
  });

  it('moves a row with the keyboard and reports the new order', async () => {
    const onReorder = vi.fn();
    render(
      <ReorderableList
        label="Pași"
        items={steps}
        renderItem={(step) => step.text}
        onReorder={onReorder}
      />,
    );

    await userEvent.tab();
    await moveDown(2);

    await waitFor(() => {
      expect(onReorder).toHaveBeenCalledWith(['b', 'c', 'a']);
    });
  });

  it('keeps the order the screen gives until the screen changes it', async () => {
    render(
      <ReorderableList
        label="Pași"
        items={steps}
        renderItem={(step) => step.text}
        onReorder={vi.fn()}
      />,
    );

    await userEvent.tab();
    await moveDown(2);

    const rows = screen.getAllByRole('row');
    expect(rows.map((row) => row.textContent)).toEqual(
      steps.map((step) => step.text),
    );
  });

  it('lets a person type in a field inside a row', async () => {
    function StepsWithFields() {
      const [texts, setTexts] = useState(['Taie ceapa']);
      return (
        <ReorderableList
          label="Pași"
          items={texts.map((text, index) => ({ id: String(index), text }))}
          renderItem={(step) => (
            <TextField
              type="text"
              label="Pas"
              value={step.text}
              onChange={(text) => {
                setTexts([text]);
              }}
            />
          )}
          onReorder={vi.fn()}
        />
      );
    }
    render(<StepsWithFields />);
    const field = screen.getByRole('textbox', { name: 'Pas' });

    await userEvent.click(field);
    await userEvent.keyboard(' mărunt');

    expect(field).toHaveProperty('value', 'Taie ceapa mărunt');
  });

  it('shows every state in English when the language is English', () => {
    render(<BoardDesktop />);

    expect(screen.getAllByRole('grid')).toHaveLength(3);
    expect(screen.getAllByText('6 chicken thighs')).toHaveLength(3);
    expect(screen.getByText('Long row')).toBeTruthy();
  });
});
