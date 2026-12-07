import { composeStories } from '@storybook/react-vite';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '..';
import * as stories from './Button.stories';

const { Main, Disabled, PendingMain, PendingWithIcon, AsLink, ExternalLink } =
  composeStories(stories);

describe('Button', () => {
  it('is spoken by its text', () => {
    render(<Main />);

    expect(
      screen.getByRole('button', { name: 'Salvează rețeta' }),
    ).toBeTruthy();
  });

  it('calls onPress when clicked', () => {
    const onPress = vi.fn();
    render(<Button onPress={onPress}>Salvează</Button>);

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
    render(<Button onPress={onPress}>Salvează</Button>);
    const button = screen.getByRole('button');

    fireEvent.keyDown(button, { key });
    fireEvent.keyUp(button, { key });

    expect(onPress).toHaveBeenCalledOnce();
  });

  it('sends the form it names', () => {
    render(
      <Button type="submit" form="recipe">
        Salvează
      </Button>,
    );
    const button = screen.getByRole('button');

    expect(button.getAttribute('type')).toBe('submit');
    expect(button.getAttribute('form')).toBe('recipe');
  });

  it('becomes a link to its href', () => {
    render(<AsLink />);

    const link = screen.getByRole('link', { name: 'Rețetă nouă' });
    expect(link.getAttribute('href')).toBe('#reteta-noua');
    expect(link.getAttribute('target')).toBeNull();
  });

  it('opens an external link in a new tab cut off from the app', () => {
    render(<ExternalLink />);

    const link = screen.getByRole('link');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('shows its icon before the text and hides it from screen readers', () => {
    render(<Button icon="plus">Rețetă nouă</Button>);

    const button = screen.getByRole('button', { name: 'Rețetă nouă' });
    const icon = button.firstElementChild;
    expect(icon?.tagName.toLowerCase()).toBe('svg');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
  });

  describe('while the app works on its press', () => {
    it('is still spoken by its text and tells it is busy', () => {
      render(<PendingMain />);

      const button = screen.getByRole('button', { name: 'Intră în cont' });
      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(button.hasAttribute('data-disabled')).toBe(false);
    });

    it('does not call onPress again', () => {
      const onPress = vi.fn();
      render(<PendingMain onPress={onPress} />);

      fireEvent.click(screen.getByRole('button'));

      expect(onPress).not.toHaveBeenCalled();
    });

    it('does not send its form a second time', () => {
      render(
        <Button type="submit" form="recipe" isPending>
          Salvează
        </Button>,
      );

      expect(screen.getByRole('button').getAttribute('type')).toBe('button');
    });

    it('shows the ring in place of its icon, hidden from screen readers', () => {
      render(<PendingWithIcon />);

      const rings = screen.getByRole('button').querySelectorAll('svg');
      expect(rings).toHaveLength(1);
      expect(rings[0]?.getAttribute('aria-hidden')).toBe('true');
      expect(rings[0]?.querySelector('circle')?.getAttribute('r')).toBe('6.5');
    });
  });
});
