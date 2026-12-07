import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { showSavedMessage, ToastRegion, type SavedMessageProps } from '..';

function message(name: string) {
  return screen.queryByRole('alertdialog', { name });
}

function show(props: SavedMessageProps) {
  act(() => {
    showSavedMessage(props);
  });
}

function wait(milliseconds: number) {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

describe('the saved message', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    render(<ToastRegion />);
  });

  afterEach(() => {
    act(() => {
      vi.runAllTimers();
    });
    vi.useRealTimers();
  });

  it('appears and leaves after 5 seconds', () => {
    show({ text: 'Rețeta a fost salvată' });
    expect(message('Rețeta a fost salvată')).not.toBeNull();

    wait(4999);
    expect(message('Rețeta a fost salvată')).not.toBeNull();

    wait(1);
    expect(message('Rețeta a fost salvată')?.inert).toBe(true);

    wait(120);
    expect(message('Rețeta a fost salvată')).toBeNull();
  });

  it('shows one message at a time, the newest', () => {
    show({ text: 'Rețeta a fost salvată' });
    show({ text: 'Lista a fost salvată' });

    expect(screen.getAllByRole('alertdialog')).toHaveLength(1);
    expect(message('Lista a fost salvată')).not.toBeNull();

    wait(5120);
    expect(screen.queryAllByRole('alertdialog')).toHaveLength(0);
  });

  it('runs its action and goes away when the action is pressed', () => {
    const onAction = vi.fn();
    show({
      text: 'Rețeta a fost salvată',
      actionLabel: 'Anulează',
      onAction,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Anulează' }));

    expect(onAction).toHaveBeenCalledOnce();
    wait(120);
    expect(message('Rețeta a fost salvată')).toBeNull();
  });

  it('goes away when its close button is pressed', () => {
    show({ text: 'Rețeta a fost salvată' });

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    wait(120);

    expect(message('Rețeta a fost salvată')).toBeNull();
  });

  it('has only the close button without an action', () => {
    show({ text: 'Rețeta a fost salvată' });

    expect(
      screen.getAllByRole('button').map((button) => button.ariaLabel),
    ).toEqual(['Close']);
  });
});
