import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as stories from './Text.stories';

const { Body, SmallGrey, Reading, Board } = composeStories(stories);

function paragraph(): HTMLElement {
  return screen.getByText(/^Încălziți uleiul/);
}

describe('Text', () => {
  it('shows its words as a paragraph', () => {
    render(<Body />);

    expect(paragraph().tagName).toBe('P');
  });

  it('is body text in ink by default', () => {
    render(<Body />);

    expect(paragraph().className).toBe('text-body text-ink');
  });

  it('takes its look and tone', () => {
    render(<SmallGrey />);

    expect(paragraph().className).toBe('text-small text-grey');
  });

  it('shows the reading look', () => {
    render(<Reading />);

    expect(paragraph().className).toBe('text-reading text-ink');
  });

  it('shows every look and tone at both widths on the board', () => {
    render(<Board />);

    expect(screen.getAllByText(/^Încălziți uleiul/)).toHaveLength(12);
  });
});
