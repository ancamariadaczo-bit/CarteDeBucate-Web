import { composeStories } from '@storybook/react-vite';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from '..';
import * as stories from './IconButton.stories';

const { Rest, Disabled, WithText } = composeStories(stories);

describe('IconButton', () => {
  it('is spoken by its label', () => {
    render(<Rest />);

    expect(screen.getByRole('button', { name: 'Închide' })).toBeTruthy();
  });

  it('hides its icon from screen readers', () => {
    render(<Rest />);

    const icon = screen.getByRole('button').firstElementChild;
    expect(icon?.tagName.toLowerCase()).toBe('svg');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows its letters but is spoken only by its label', () => {
    render(<WithText />);

    const button = screen.getByRole('button', { name: 'Contul tău, Ștefan' });
    expect(button.textContent).toBe('Ș');
    expect(button.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
  });

  it('calls onPress when clicked', () => {
    const onPress = vi.fn();
    render(<IconButton icon="close" label="Închide" onPress={onPress} />);

    fireEvent.click(screen.getByRole('button'));

    expect(onPress).toHaveBeenCalledOnce();
  });

  it('does not call onPress when disabled', () => {
    const onPress = vi.fn();
    render(<Disabled onPress={onPress} />);

    fireEvent.click(screen.getByRole('button'));

    expect(onPress).not.toHaveBeenCalled();
  });

  it.each(['Enter', ' '])('is pressed with the %j key', (key) => {
    const onPress = vi.fn();
    render(<IconButton icon="close" label="Închide" onPress={onPress} />);
    const button = screen.getByRole('button');

    fireEvent.keyDown(button, { key });
    fireEvent.keyUp(button, { key });

    expect(onPress).toHaveBeenCalledOnce();
  });
});
