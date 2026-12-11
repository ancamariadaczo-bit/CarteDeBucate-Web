import { composeStories } from '@storybook/react-vite';
import { render, screen, within } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { Select } from '..';
import * as stories from './Select.stories';

const { Closed, LabelShown, Disabled } = composeStories(stories);
const { BoardDesktop } = composeStories(stories, {
  initialGlobals: { locale: 'en-US' },
});

const items = [
  { id: 'saved', text: 'Salvată' },
  { id: 'to-try', text: 'De încercat' },
  { id: 'tried', text: 'Încercată' },
];

describe('Select', () => {
  it('is spoken by its label and the chosen item when the label is hidden', () => {
    render(<Closed />);

    const trigger = screen.getByRole('button');
    expect(trigger.getAttribute('aria-labelledby')).toBeTruthy();
    expect(trigger.textContent).toContain('De încercat');
    expect(screen.queryByText('Stare')).toBeNull();
    expect(screen.getByLabelText('Stare')).toBeTruthy();
  });

  it('shows its label above the pill when asked', () => {
    render(<LabelShown />);

    expect(screen.getByText('Stare')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Stare/ }).textContent).toContain(
      'De încercat',
    );
  });

  it('reports the id of the item chosen with the pointer', async () => {
    const onChange = vi.fn();
    render(
      <Select label="Stare" items={items} value="saved" onChange={onChange} />,
    );

    await userEvent.click(screen.getByRole('button'));
    await userEvent.click(
      within(screen.getByRole('listbox')).getByRole('option', {
        name: 'Încercată',
      }),
    );

    expect(onChange).toHaveBeenCalledWith('tried');
  });

  it('reports the id of the item chosen with the keyboard', async () => {
    const onChange = vi.fn();
    render(
      <Select label="Stare" items={items} value="saved" onChange={onChange} />,
    );

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith('to-try');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('marks only the chosen item as chosen', async () => {
    render(<Select label="Stare" items={items} value="tried" />);

    await userEvent.click(screen.getByRole('button'));
    const options = within(screen.getByRole('listbox')).getAllByRole('option');

    expect(
      options.map((option) => option.getAttribute('aria-selected')),
    ).toEqual(['false', 'false', 'true']);
  });

  it('shows the value it is given until the parent changes it', async () => {
    render(<Select label="Stare" items={items} value="saved" />);
    const trigger = screen.getByRole('button');

    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('option', { name: 'Încercată' }));

    expect(trigger.textContent).toContain('Salvată');
  });

  it('does not open or report a choice when not available', async () => {
    const onChange = vi.fn();
    render(<Disabled onChange={onChange} />);
    const trigger = screen.getByRole<HTMLButtonElement>('button');

    await userEvent.click(trigger, { pointerEventsCheck: 0 });

    expect(trigger.disabled).toBe(true);
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows every state in English when the language is English', () => {
    render(<BoardDesktop />);

    expect(screen.getAllByRole('button')).toHaveLength(6);
    expect(screen.getAllByText('To try')).not.toHaveLength(0);
    expect(screen.getByText('Not available')).toBeTruthy();
  });
});
