import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { NumberField } from '..';
import * as stories from './NumberField.stories';

const { Rest, WithHelp, AtMinimum, AtMaximum } = composeStories(stories);

function describedBy(element: HTMLElement) {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent)
    .join(' ');
}

describe('NumberField', () => {
  it('is spoken by its label, and each button by its own label and the field label', () => {
    render(<Rest />);

    expect(screen.getByRole('textbox', { name: 'Porții' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Mai puține Porții' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Mai multe Porții' }),
    ).toBeTruthy();
  });

  it('names its help text', () => {
    render(<WithHelp />);

    expect(describedBy(screen.getByRole('textbox'))).toContain(
      'Cantitățile ingredientelor',
    );
  });

  it('steps with the plus and minus buttons', async () => {
    render(<Rest />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Mai multe Porții' }),
    );
    expect(screen.getByRole('textbox')).toHaveProperty('value', '5');
    await userEvent.click(
      screen.getByRole('button', { name: 'Mai puține Porții' }),
    );
    expect(screen.getByRole('textbox')).toHaveProperty('value', '4');
  });

  it('steps by its step', async () => {
    const onChange = vi.fn();
    render(
      <NumberField
        label="Grame"
        decrementLabel="Mai puțin"
        incrementLabel="Mai mult"
        value={100}
        onChange={onChange}
        step={50}
      />,
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'Mai mult Grame' }),
    );
    expect(onChange).toHaveBeenLastCalledWith(150);
  });

  it('steps with the arrow keys', async () => {
    render(<Rest />);

    await userEvent.click(screen.getByRole('textbox'));
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(screen.getByRole('textbox')).toHaveProperty('value', '6');
  });

  it('turns the minus button off at its smallest value', () => {
    render(<AtMinimum />);

    expect(
      screen.getByRole('button', { name: 'Mai puține Porții' }),
    ).toHaveProperty('disabled', true);
  });

  it('turns the plus button off at its largest value', () => {
    render(<AtMaximum />);

    expect(
      screen.getByRole('button', { name: 'Mai multe Porții' }),
    ).toHaveProperty('disabled', true);
  });

  it('keeps a typed number within its limits', async () => {
    render(<Rest />);

    const input = screen.getByRole('textbox');
    await userEvent.tripleClick(input);
    await userEvent.keyboard('0');
    await userEvent.tab();
    expect(input).toHaveProperty('value', '1');
  });
});
