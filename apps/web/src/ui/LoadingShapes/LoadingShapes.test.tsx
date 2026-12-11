import { composeStories } from '@storybook/react-vite';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as stories from './LoadingShapes.stories';

const { Default, ThreeRows } = composeStories(stories);

function shapeRows(container: HTMLElement) {
  return container.querySelectorAll('[aria-hidden="true"] > div');
}

describe('LoadingShapes', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('tells screen readers that the section is loading', () => {
    const { container } = render(<Default />);

    expect(screen.getByText('Se încarcă rețetele')).toBeDefined();
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  it('shows nothing during a quick load', () => {
    const { container } = render(<Default />);

    act(() => {
      vi.advanceTimersByTime(299);
    });

    expect(shapeRows(container)).toHaveLength(0);
  });

  it('shows six rows hidden from screen readers after 300 ms', () => {
    const { container } = render(<Default />);

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(shapeRows(container)).toHaveLength(6);
    expect(
      screen.getByText('Se încarcă rețetele').closest('[aria-hidden]'),
    ).toBeNull();
  });

  it('shows as many rows as asked for', () => {
    const { container } = render(<ThreeRows />);

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(shapeRows(container)).toHaveLength(3);
  });

  it('stops its timer when the list arrives first', () => {
    const { unmount } = render(<Default />);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
