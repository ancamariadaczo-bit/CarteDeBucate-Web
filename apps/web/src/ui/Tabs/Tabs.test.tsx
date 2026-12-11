import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { Tabs } from '..';
import * as stories from './Tabs.stories';

const { FirstChosen } = composeStories(stories);
const { BoardDesktop } = composeStories(stories, {
  initialGlobals: { locale: 'en-US' },
});

const tabs = [
  { id: 'account', text: 'Cont', content: 'Adresa de e-mail' },
  { id: 'look', text: 'Aspect', content: 'Mărimea literelor' },
  { id: 'backup', text: 'Copii de siguranță', content: 'Descarcă tot' },
];

describe('Tabs', () => {
  it('speaks the row by its label and each tab by its name', () => {
    render(<FirstChosen />);

    expect(
      screen.getByRole('tablist', { name: 'Secțiunile setărilor' }),
    ).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Aspect' })).toBeTruthy();
  });

  it('shows the first section until another is chosen', () => {
    render(<Tabs label="Secțiuni" tabs={tabs} />);

    expect(screen.getByRole('tabpanel').textContent).toBe('Adresa de e-mail');
  });

  it('moves with the arrow keys and tells onSelectionChange', async () => {
    const onSelectionChange = vi.fn();
    render(
      <Tabs
        label="Secțiuni"
        tabs={tabs}
        onSelectionChange={onSelectionChange}
      />,
    );

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{ArrowRight}');

    expect(onSelectionChange).toHaveBeenCalledWith('look');
    expect(onSelectionChange).toHaveBeenLastCalledWith('backup');
    expect(screen.getByRole('tab', { selected: true }).textContent).toBe(
      'Copii de siguranță',
    );
    expect(screen.getByRole('tabpanel').textContent).toBe('Descarcă tot');
  });

  it('keeps the tab the screen chose until the screen changes it', async () => {
    const onSelectionChange = vi.fn();
    render(
      <Tabs
        label="Secțiuni"
        tabs={tabs}
        selectedKey="look"
        onSelectionChange={onSelectionChange}
      />,
    );

    await userEvent.click(screen.getByRole('tab', { name: 'Cont' }));

    expect(onSelectionChange).toHaveBeenCalledWith('account');
    expect(screen.getByRole('tab', { selected: true }).textContent).toBe(
      'Aspect',
    );
  });

  it('shows every state in English when the language is English', () => {
    render(<BoardDesktop />);

    expect(screen.getAllByRole('tablist')).toHaveLength(4);
    expect(screen.getAllByRole('tab', { name: 'Account' })).toHaveLength(4);
    expect(screen.getByText('Another chosen')).toBeTruthy();
  });
});
