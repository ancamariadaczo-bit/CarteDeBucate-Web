import { composeStories } from '@storybook/react-vite';
import { render, screen, within } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { IconButton, Menu } from '..';
import * as stories from './Menu.stories';

const { Closed } = composeStories(stories);
const { BoardDesktop } = composeStories(stories, {
  initialGlobals: { locale: 'en-US' },
});

const items = [
  { id: 'edit', text: 'Editează rețeta' },
  { id: 'print', text: 'Tipărește' },
  { id: 'share', text: 'Trimite familiei', isDisabled: true },
];

function renderMenu(onAction = vi.fn()) {
  render(
    <Menu
      trigger={<IconButton icon="more" label="Mai multe acțiuni" />}
      items={items}
      onAction={onAction}
    />,
  );
  return onAction;
}

describe('Menu', () => {
  it('is named by its button and stays closed until pressed', () => {
    render(<Closed />);

    const trigger = screen.getByRole('button', { name: 'Mai multe acțiuni' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('calls onAction with the id of the item pressed and closes', async () => {
    const onAction = renderMenu();

    await userEvent.click(screen.getByRole('button'));
    await userEvent.click(
      within(screen.getByRole('menu')).getByRole('menuitem', {
        name: 'Tipărește',
      }),
    );

    expect(onAction).toHaveBeenCalledWith('print');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('runs the item reached with the keyboard', async () => {
    const onAction = renderMenu();

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');

    expect(onAction).toHaveBeenCalledWith('print');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('does nothing when an item that is not available is pressed', async () => {
    const onAction = renderMenu();

    await userEvent.click(screen.getByRole('button'));
    const item = screen.getByRole('menuitem', { name: 'Trimite familiei' });
    await userEvent.click(item, { pointerEventsCheck: 0 });

    expect(item.getAttribute('aria-disabled')).toBe('true');
    expect(onAction).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeTruthy();
  });

  it('shows every state in English when the language is English', () => {
    render(<BoardDesktop />);

    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Actions' })).toBeTruthy();
    expect(screen.getByText('Try it')).toBeTruthy();
  });
});
