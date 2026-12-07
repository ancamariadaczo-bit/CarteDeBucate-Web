import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusLabel } from '..';
import * as stories from './StatusLabel.stories';

const { Rest } = composeStories(stories);
const { BoardDesktop } = composeStories(stories, {
  initialGlobals: { locale: 'en-US' },
});

describe('StatusLabel', () => {
  it('shows the status word it is given', () => {
    render(<StatusLabel>Necesită modificări</StatusLabel>);

    expect(screen.getByText('Necesită modificări')).toBeTruthy();
  });

  it('shows the Romanian sample by default', () => {
    render(<Rest />);

    expect(screen.getByText('De încercat')).toBeTruthy();
  });

  it('shows every status word in English when the language is English', () => {
    render(<BoardDesktop />);

    expect(screen.getByText('Needs changes')).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
  });
});
