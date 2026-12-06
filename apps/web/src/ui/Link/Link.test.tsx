import { composeStories } from '@storybook/react-vite';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RouterProvider } from '..';
import { Link } from './Link';
import * as stories from './Link.stories';

const { Underlined, External, Bare } = composeStories(stories);

describe('Link', () => {
  it('is spoken by its text and points at its href', () => {
    render(<Underlined />);

    const link = screen.getByRole('link', { name: 'Ți-ai uitat parola?' });
    expect(link.getAttribute('href')).toBe('#am-uitat-parola');
    expect(link.getAttribute('target')).toBeNull();
    expect(link.getAttribute('rel')).toBeNull();
  });

  it('opens an external page in a new tab cut off from the app', () => {
    render(<External />);

    const link = screen.getByRole('link', {
      name: 'pagina sursă a bucătăresei',
    });
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('is spoken by the content of a bare row', () => {
    render(<Bare />);

    expect(
      screen.getByRole('link', { name: /Sarmale în foi de varză murată/ }),
    ).toBeDefined();
  });

  it('goes through the app router when the app provides one', () => {
    const navigate = vi.fn();
    render(
      <RouterProvider navigate={navigate}>
        <Link href="/retete/sarmale">Sarmale</Link>
      </RouterProvider>,
    );

    fireEvent.click(screen.getByRole('link', { name: 'Sarmale' }));

    expect(navigate).toHaveBeenCalledWith('/retete/sarmale', undefined);
  });

  it('leaves an external page to the browser, not the app router', () => {
    const navigate = vi.fn();
    render(
      <RouterProvider navigate={navigate}>
        <Link href="https://example.com/sarmale" isExternal>
          Sarmale
        </Link>
      </RouterProvider>,
    );

    fireEvent.click(screen.getByRole('link', { name: 'Sarmale' }));

    expect(navigate).not.toHaveBeenCalled();
  });
});
