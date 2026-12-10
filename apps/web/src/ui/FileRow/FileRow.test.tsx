import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { FileRow } from '..';
import * as stories from './FileRow.stories';

const { Sending, Sent } = composeStories(stories);

describe('FileRow', () => {
  it('shows the progress as a bar named after the file', () => {
    render(<Sending />);

    const progressBar = screen.getByRole('progressbar', {
      name: 'ciorbă-de-perișoare.jpg',
    });
    expect(progressBar.getAttribute('aria-valuenow')).toBe('45');
    expect(progressBar.textContent).toContain('45');
  });

  it('shows the sent line instead of the bar once the file is sent', () => {
    const { rerender } = render(
      <FileRow
        name="ciorbă-de-perișoare.jpg"
        progress={100}
        removeLabel="Oprește trimiterea"
        onRemove={() => {}}
      />,
    );
    expect(screen.getByRole('progressbar')).toBeTruthy();

    rerender(
      <FileRow
        name="ciorbă-de-perișoare.jpg"
        progress={100}
        doneText="2,4 MB · trimis"
        removeLabel="Elimină fișierul"
        onRemove={() => {}}
      />,
    );

    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getByText('2,4 MB · trimis')).toBeTruthy();
    expect(screen.getByText('ciorbă-de-perișoare.jpg')).toBeTruthy();
  });

  it('shows only the name when neither progress nor the sent line is given', () => {
    render(
      <FileRow
        name="ciorbă-de-perișoare.jpg"
        removeLabel="Elimină fișierul"
        onRemove={() => {}}
      />,
    );

    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getByText('ciorbă-de-perișoare.jpg')).toBeTruthy();
  });

  it('stops sending with the close button', async () => {
    const onRemove = vi.fn();
    render(<Sending onRemove={onRemove} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Oprește trimiterea' }),
    );

    expect(onRemove).toHaveBeenCalledOnce();
  });

  it('removes a sent file with the keyboard', async () => {
    const onRemove = vi.fn();
    render(<Sent onRemove={onRemove} />);

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');

    expect(onRemove).toHaveBeenCalledOnce();
  });
});
