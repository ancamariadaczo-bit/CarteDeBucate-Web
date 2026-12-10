import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { FileDropZone } from '..';
import * as stories from './FileDropZone.stories';

const { Waiting, Mistake, Disabled } = composeStories(stories);
const { BoardDesktop } = composeStories(stories, {
  initialGlobals: { locale: 'en-US' },
});

function fileInput() {
  const input = document.querySelector('input[type="file"]');
  if (!(input instanceof HTMLInputElement)) {
    throw new Error('The zone has no file input.');
  }
  return input;
}

describe('FileDropZone', () => {
  it('is spoken by its sentence and offers a button to choose a file', () => {
    render(<Waiting />);

    expect(
      screen.getByRole('button', { name: 'Trage fotografia rețetei aici' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Alege o fotografie' }),
    ).toBeTruthy();
  });

  it('calls onSelect with a chosen file', async () => {
    const onSelect = vi.fn();
    render(
      <FileDropZone
        label="Trage copia aici"
        hint="Fișier JSON"
        buttonLabel="Alege fișierul"
        dropLabel="Lasă aici"
        acceptedFileTypes={['application/json']}
        onSelect={onSelect}
      />,
    );
    const copy = new File(['{}'], 'retete.json', { type: 'application/json' });

    await userEvent.upload(fileInput(), copy);

    expect(fileInput().accept).toBe('application/json');
    expect(fileInput().multiple).toBe(false);
    expect(onSelect).toHaveBeenCalledWith([copy]);
  });

  it('lets the picker choose several files with allowsMultiple', () => {
    render(<Waiting allowsMultiple />);

    expect(fileInput().multiple).toBe(true);
  });

  it('shows the mistake in place of the hint', () => {
    render(<Mistake />);

    expect(screen.getByRole('alert').textContent).toBe(
      'Fișierul este prea mare. Alege o fotografie de cel mult 10 MB.',
    );
    expect(screen.queryByText('JPG, PNG sau WebP, cel mult 10 MB')).toBeNull();
  });

  it('does not open the picker when not available', () => {
    render(<Disabled />);

    expect(
      screen.getByRole<HTMLButtonElement>('button', {
        name: 'Alege o fotografie',
      }).disabled,
    ).toBe(true);
  });

  it('shows every state in English when the language is English', () => {
    render(<BoardDesktop />);

    expect(screen.getAllByText('Drag the recipe photo here')).toHaveLength(4);
    expect(screen.getByRole('alert').textContent).toBe(
      'This file is too large. Choose a photo of 10 MB or less.',
    );
  });
});
