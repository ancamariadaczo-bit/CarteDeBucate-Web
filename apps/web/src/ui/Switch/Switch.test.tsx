import { composeStories } from '@storybook/react-vite';
import { fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { Switch } from '..';
import * as stories from './Switch.stories';

const { Off, On, Disabled } = composeStories(stories);
const { CatalogDesktop } = composeStories(stories, {
  initialGlobals: { locale: 'en-US' },
});

describe('Switch', () => {
  it('is spoken by its label', () => {
    render(<Off />);

    expect(
      screen.getByRole('switch', {
        name: 'Păstrează ecranul aprins în timp ce gătești',
      }),
    ).toBeTruthy();
  });

  it('reports whether it is on', () => {
    render(<On />);

    expect(screen.getByRole<HTMLInputElement>('switch').checked).toBe(true);
  });

  it('turns on when clicked and tells onChange', () => {
    const onChange = vi.fn();
    render(<Switch onChange={onChange}>Fotografii</Switch>);

    fireEvent.click(screen.getByRole('switch'));

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('turns on and off with the Space key', async () => {
    const onChange = vi.fn();
    render(<Switch onChange={onChange}>Fotografii</Switch>);
    const control = screen.getByRole<HTMLInputElement>('switch');

    await userEvent.tab();
    await userEvent.keyboard(' ');
    expect(control.checked).toBe(true);

    await userEvent.keyboard(' ');
    expect(control.checked).toBe(false);
    expect(onChange.mock.calls).toEqual([[true], [false]]);
  });

  it('stays as it was given when the parent does not change it', () => {
    render(<Switch isSelected={false}>Fotografii</Switch>);
    const control = screen.getByRole<HTMLInputElement>('switch');

    fireEvent.click(control);

    expect(control.checked).toBe(false);
  });

  it('does not change or call onChange when not available', async () => {
    const onChange = vi.fn();
    render(<Disabled onChange={onChange} />);
    const control = screen.getByRole<HTMLInputElement>('switch');

    await userEvent.click(control, { pointerEventsCheck: 0 });

    expect(control.disabled).toBe(true);
    expect(control.checked).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows every state in English when the language is English', () => {
    render(<CatalogDesktop />);

    expect(screen.getAllByRole('switch')).toHaveLength(6);
    expect(
      screen.getAllByText('Keep the screen on while cooking'),
    ).toHaveLength(3);
    expect(screen.getByText('Not available')).toBeTruthy();
  });
});
