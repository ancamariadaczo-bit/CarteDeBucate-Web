import { composeStories } from '@storybook/react-vite';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from '..';
import * as stories from './Icon.stories';

const { Default } = composeStories(stories);

function drawn(container: HTMLElement): SVGSVGElement {
  const icon = container.querySelector('svg');
  if (!icon) throw new Error('No icon was drawn.');
  return icon;
}

describe('Icon', () => {
  it('is hidden from screen readers', () => {
    const { container } = render(<Default />);

    expect(drawn(container).getAttribute('aria-hidden')).toBe('true');
  });

  it('draws a line icon in the text colour with the common stroke', () => {
    const { container } = render(<Icon name="plus" size={20} />);
    const icon = drawn(container);

    expect(icon.getAttribute('stroke')).toBe('currentColor');
    expect(icon.getAttribute('fill')).toBe('none');
    expect(icon.getAttribute('stroke-width')).toBe('1.6');
  });

  it.each([
    ['chevron-down', '1.8'],
    ['check', '2'],
    ['upload', '1.4'],
    ['file', '1.4'],
  ] as const)('draws %s with its own stroke %s', (name, strokeWidth) => {
    const { container } = render(<Icon name={name} size={20} />);

    expect(drawn(container).getAttribute('stroke-width')).toBe(strokeWidth);
  });

  it.each([
    ['more', 3],
    ['grip', 6],
  ] as const)('draws %s as %i filled dots', (name, dots) => {
    const { container } = render(<Icon name={name} size={20} />);
    const icon = drawn(container);

    expect(icon.getAttribute('fill')).toBe('currentColor');
    expect(icon.getAttribute('stroke')).toBe('none');
    expect(icon.querySelectorAll('circle')).toHaveLength(dots);
  });

  it('draws eye-off as the eye with a line through it', () => {
    const eye = drawn(render(<Icon name="eye" size={20} />).container);
    const eyeOff = drawn(render(<Icon name="eye-off" size={20} />).container);

    expect(eyeOff.innerHTML).toBe(
      `${eye.innerHTML}<path d="M4.5 4.5l15 15"></path>`,
    );
  });
});
