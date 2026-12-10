import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { ToggleGroup } from '..';
import * as stories from './ToggleGroup.stories';

const { FirstChosen, Disabled } = composeStories(stories);
const { BoardDesktop } = composeStories(stories, {
  initialGlobals: { locale: 'en-US' },
});

const items = [
  { id: 'ro', text: 'Română' },
  { id: 'en', text: 'English' },
];

describe('ToggleGroup', () => {
  it('is spoken by its label, with a name for each side', () => {
    render(<FirstChosen />);

    expect(
      screen.getByRole('radiogroup', { name: 'Limba aplicației' }),
    ).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Română' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'English' })).toBeTruthy();
  });

  it('reports the id of the side a person chooses', async () => {
    const onSelectionChange = vi.fn();
    render(
      <ToggleGroup
        label="Limba"
        items={items}
        selectedKey="ro"
        onSelectionChange={onSelectionChange}
      />,
    );

    await userEvent.click(screen.getByRole('radio', { name: 'English' }));

    expect(onSelectionChange).toHaveBeenCalledWith('en');
  });

  it('keeps one side chosen when the chosen side is pressed again', async () => {
    const onSelectionChange = vi.fn();
    render(
      <ToggleGroup
        label="Limba"
        items={items}
        selectedKey="ro"
        onSelectionChange={onSelectionChange}
      />,
    );

    await userEvent.click(screen.getByRole('radio', { name: 'Română' }));

    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(
      screen.getByRole<HTMLInputElement>('radio', { name: 'Română' }),
    ).toHaveProperty('ariaChecked', 'true');
  });

  it('shows the side the parent chose, not the one pressed', async () => {
    render(
      <ToggleGroup
        label="Limba"
        items={items}
        selectedKey="ro"
        onSelectionChange={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole('radio', { name: 'English' }));

    expect(screen.getByRole('radio', { name: 'English' })).toHaveProperty(
      'ariaChecked',
      'false',
    );
  });

  it('chooses with the arrow keys and Space', async () => {
    const onSelectionChange = vi.fn();
    render(
      <ToggleGroup
        label="Limba"
        items={items}
        selectedKey="ro"
        onSelectionChange={onSelectionChange}
      />,
    );

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard(' ');

    expect(onSelectionChange).toHaveBeenCalledWith('en');
  });

  it('does not change or report when not available', async () => {
    const onSelectionChange = vi.fn();
    render(<Disabled onSelectionChange={onSelectionChange} />);

    await userEvent.click(screen.getByRole('radio', { name: 'Căni' }), {
      pointerEventsCheck: 0,
    });

    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it('shows every state in English when the language is English', () => {
    render(<BoardDesktop />);

    expect(screen.getAllByRole('radiogroup')).toHaveLength(6);
    expect(screen.getAllByText('Grams')).toHaveLength(3);
    expect(screen.getByText('Not available')).toBeTruthy();
  });
});
