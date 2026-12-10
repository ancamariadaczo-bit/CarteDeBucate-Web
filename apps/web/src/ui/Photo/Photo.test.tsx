import { composeStories } from '@storybook/react-vite';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Photo } from '..';
import * as stories from './Photo.stories';

const { WithPhoto, NoPhoto, BoardDesktop } = composeStories(stories);

const fallback = <span>drawing</span>;

describe('Photo', () => {
  it('shows the photo with its spoken name', () => {
    render(<WithPhoto />);

    expect(
      screen.getByRole('img', {
        name: 'Ciorbă de perișoare într-o farfurie adâncă',
      }),
    ).toBeTruthy();
    expect(screen.queryByTestId('fallback')).toBeNull();
  });

  it('shows the fallback when there is no photo', () => {
    render(<NoPhoto />);

    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByTestId('fallback')).toBeTruthy();
  });

  it('falls back when the photo fails to load', () => {
    render(<Photo src="/soup.jpg" alt="Soup" fallback={fallback} />);

    fireEvent.error(screen.getByRole('img', { name: 'Soup' }));

    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('drawing')).toBeTruthy();
  });

  it('tries a new photo after an earlier one failed', () => {
    const { rerender } = render(
      <Photo src="/soup.jpg" alt="Soup" fallback={fallback} />,
    );
    fireEvent.error(screen.getByRole('img', { name: 'Soup' }));

    rerender(<Photo src="/stew.jpg" alt="Stew" fallback={fallback} />);

    expect(screen.getByRole('img', { name: 'Stew' }).getAttribute('src')).toBe(
      '/stew.jpg',
    );
    expect(screen.queryByText('drawing')).toBeNull();
  });

  it('shows every state on the board', () => {
    render(<BoardDesktop />);

    expect(screen.getAllByRole('img')).toHaveLength(4);
  });
});
