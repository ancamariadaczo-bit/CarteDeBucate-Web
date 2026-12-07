import { composeStories } from '@storybook/react-vite';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from '..';
import * as stories from './Checkbox.stories';

const { Rest, Selected, Disabled } = composeStories(stories);

describe('Checkbox', () => {
  it('is spoken by its label', () => {
    render(<Rest />);

    expect(
      screen.getByRole('checkbox', { name: '500 g făină albă' }),
    ).toBeTruthy();
  });

  it('starts ticked with defaultSelected', () => {
    render(<Selected />);

    expect(screen.getByRole<HTMLInputElement>('checkbox').checked).toBe(true);
  });

  it('toggles with Space and reports the new state', () => {
    const onChange = vi.fn();
    render(<Checkbox onChange={onChange}>Făină</Checkbox>);
    const checkbox = screen.getByRole<HTMLInputElement>('checkbox');

    fireEvent.keyDown(checkbox, { key: ' ' });
    fireEvent.keyUp(checkbox, { key: ' ' });
    fireEvent.click(checkbox);

    expect(checkbox.checked).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith(true);
  });

  it('follows isSelected when the screen holds the state', () => {
    const onChange = vi.fn();
    render(
      <Checkbox isSelected onChange={onChange}>
        Făină
      </Checkbox>,
    );
    const checkbox = screen.getByRole<HTMLInputElement>('checkbox');

    fireEvent.click(checkbox);

    expect(onChange).toHaveBeenCalledWith(false);
    expect(checkbox.checked).toBe(true);
  });

  it('cannot be changed when disabled', () => {
    const onChange = vi.fn();
    render(<Disabled onChange={onChange} />);
    const checkbox = screen.getByRole<HTMLInputElement>('checkbox');

    fireEvent.click(screen.getByText('500 g făină albă'));

    expect(checkbox.disabled).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('hides its drawing from screen readers', () => {
    render(<Rest />);

    expect(document.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });
});
