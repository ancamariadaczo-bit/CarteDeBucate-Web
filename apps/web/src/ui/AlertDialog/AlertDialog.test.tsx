import { composeStories } from '@storybook/react-vite';
import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { AlertDialog } from '..';
import * as stories from './AlertDialog.stories';

const { DangerousConfirm, MainConfirm, WaitingAfterConfirm, OpensAndCancels } =
  composeStories(stories);

describe('AlertDialog', () => {
  it('is an alert dialog named by its title and described by its sentence', () => {
    render(<DangerousConfirm />);

    const dialog = screen.getByRole('alertdialog', { name: 'Ștergi rețeta?' });
    const sentence = document.getElementById(
      dialog.getAttribute('aria-describedby') ?? '',
    );
    expect(sentence?.textContent).toContain('Nu o mai poți recupera.');
  });

  it('starts the keyboard on cancel', () => {
    render(<DangerousConfirm />);

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Renunță' }),
    );
  });

  it('confirms and stays open for the screen to close', async () => {
    const onConfirm = vi.fn();
    render(<MainConfirm onConfirm={onConfirm} />);

    await userEvent.click(screen.getByRole('button', { name: 'Adu din nou' }));

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.getByRole('alertdialog')).toBeTruthy();
  });

  it('does not confirm twice while the app works', async () => {
    const onConfirm = vi.fn();
    render(<WaitingAfterConfirm onConfirm={onConfirm} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Șterge rețeta' }),
    );

    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('cannot be cancelled while the app works', async () => {
    const onOpenChange = vi.fn();
    render(<WaitingAfterConfirm onOpenChange={onOpenChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Renunță' }));
    await userEvent.keyboard('{Escape}');

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('cancels on Escape and gives the focus back to its trigger', async () => {
    const onOpenChange = vi.fn();
    render(<OpensAndCancels onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole('button', { name: 'Șterge rețeta' });

    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');

    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).toBeNull();
    });
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
  });

  it('cancels with the cancel button', async () => {
    const onOpenChange = vi.fn();
    render(
      <AlertDialog
        isOpen
        onOpenChange={onOpenChange}
        title="Ștergi rețeta?"
        cancelLabel="Renunță"
        confirmLabel="Șterge"
        onConfirm={() => {}}
      >
        Nu o mai poți recupera.
      </AlertDialog>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Renunță' }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('does not close on a press outside it', async () => {
    const onOpenChange = vi.fn();
    render(<DangerousConfirm onOpenChange={onOpenChange} />);

    await userEvent.click(document.body);

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
