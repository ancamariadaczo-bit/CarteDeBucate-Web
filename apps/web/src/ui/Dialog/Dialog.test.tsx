import { composeStories } from '@storybook/react-vite';
import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import * as stories from './Dialog.stories';

const { Open, OpensDialog } = composeStories(stories);

describe('Dialog', () => {
  it('is a dialog named by its title, with a named close button', () => {
    render(<Open />);

    const dialog = screen.getByRole('dialog', {
      name: 'Adaugi ingredientele în lista de cumpărături?',
    });
    expect(dialog.textContent).toContain('Le poți bifa pe rând în magazin.');
    expect(screen.getByRole('button', { name: 'Închide' })).toBeTruthy();
  });

  it('confirms and stays open for the screen to close', async () => {
    const onConfirm = vi.fn();
    render(<Open onConfirm={onConfirm} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Adaugă în listă' }),
    );

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('keeps the focus inside while it is open', async () => {
    render(<Open />);
    const close = screen.getByRole('button', { name: 'Închide' });

    for (const name of ['Închide', 'Renunță', 'Adaugă în listă', 'Închide']) {
      await userEvent.tab();
      expect(document.activeElement).toBe(screen.getByRole('button', { name }));
    }
    expect(document.activeElement).toBe(close);
  });

  it('closes on Escape and gives the focus back to its trigger', async () => {
    const onOpenChange = vi.fn();
    render(<OpensDialog onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole('button', {
      name: 'Adaugă la cumpărături',
    });

    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');

    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
  });

  it.each(['Închide', 'Renunță'])('closes with %s', async (name) => {
    const onOpenChange = vi.fn();
    render(<Open onOpenChange={onOpenChange} />);

    await userEvent.click(screen.getByRole('button', { name }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes on a press outside it', async () => {
    const onOpenChange = vi.fn();
    render(<Open onOpenChange={onOpenChange} />);

    await userEvent.click(document.body);

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
