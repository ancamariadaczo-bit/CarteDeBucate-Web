import { tokens } from '@cdb/tokens';
import { composeStories } from '@storybook/react-vite';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { glyphTestLine } from './StyleGuide';
import * as stories from './StyleGuide.stories';

const { Default } = composeStories(stories);

function row(token: string): HTMLElement {
  const cell = screen.getByRole('cell', { name: token });
  const tableRow = cell.closest('tr');
  if (!tableRow) throw new Error(`${token} is not in a table row.`);
  return tableRow;
}

describe('style guide', () => {
  it.each(Object.entries(tokens.color))(
    'shows colour %s with %s',
    (name, hex) => {
      render(<Default />);
      expect(within(row(`bg-${name}`)).getByText(hex)).toBeTruthy();
    },
  );

  it.each(Object.entries(tokens.text))(
    'shows type style %s with its values',
    (name, style) => {
      render(<Default />);
      const cells = within(row(`text-${name}`));
      expect(cells.getByText(`${String(style.size)} px`)).toBeTruthy();
      expect(cells.getByText(String(style.lineHeight))).toBeTruthy();
      expect(cells.getByText(`${String(style.letterSpacing)}em`)).toBeTruthy();
    },
  );

  it.each(Object.entries(tokens.size))(
    'shows size %s with %d px',
    (name, px) => {
      render(<Default />);
      expect(within(row(name)).getByText(`${String(px)} px`)).toBeTruthy();
    },
  );

  it.each(Object.entries(tokens.radius))(
    'shows radius %s with %d px',
    (name, px) => {
      render(<Default />);
      expect(
        within(row(`rounded-${name}`)).getByText(`${String(px)} px`),
      ).toBeTruthy();
    },
  );

  it.each(Object.entries(tokens.font.weight))(
    'shows the glyph test line at weight %s',
    (name, weight) => {
      render(<Default />);
      expect(
        within(row(`font-${name} ${String(weight)}`)).getByText(glyphTestLine),
      ).toBeTruthy();
    },
  );

  it.each(Object.entries(tokens.motion.duration))(
    'shows duration %s with %d ms',
    (name, ms) => {
      render(<Default />);
      expect(
        within(row(`duration-${name}`)).getByText(`${String(ms)} ms`),
      ).toBeTruthy();
    },
  );

  it.each(Object.entries(tokens.motion.ease))(
    'shows easing %s with its curve',
    (name, curve) => {
      render(<Default />);
      expect(within(row(`ease-${name}`)).getByText(curve)).toBeTruthy();
    },
  );

  it('shows both loops, the breathing rows staggered', () => {
    render(<Default />);
    expect(
      within(row('animate-turn')).getByText(
        `${String(tokens.motion.loop.turn.duration)} ms, linear`,
      ),
    ).toBeTruthy();
    const breathe = row('animate-breathe stagger-*');
    for (const stagger of ['stagger-0', 'stagger-1', 'stagger-2']) {
      expect(breathe.getElementsByClassName(stagger)).toHaveLength(1);
    }
  });

  it('shows the desk breakpoint', () => {
    render(<Default />);
    expect(within(row('desk')).getByText('900 px')).toBeTruthy();
  });
});
