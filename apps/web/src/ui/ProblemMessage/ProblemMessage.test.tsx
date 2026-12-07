import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'storybook/test';
import { describe, expect, it, vi } from 'vitest';
import { ProblemMessage } from '..';
import * as stories from './ProblemMessage.stories';

const { WithAction, MessageOnly } = composeStories(stories);

describe('ProblemMessage', () => {
  it('is an alert that says what went wrong', () => {
    render(<MessageOnly />);

    expect(screen.getByRole('alert').textContent).toBe(
      'Nu am putut citi rețeta de pe pagina aceasta.',
    );
  });

  it('shows no button without a way out', () => {
    render(<MessageOnly />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows no button for a label without a handler', () => {
    render(
      <ProblemMessage actionLabel="Încearcă din nou">
        Nu am putut citi rețeta de pe pagina aceasta.
      </ProblemMessage>,
    );

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('offers the way out as a button named by its label', async () => {
    const onAction = vi.fn();
    render(<WithAction onAction={onAction} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Încearcă din nou' }),
    );

    expect(onAction).toHaveBeenCalledOnce();
  });

  it('takes the way out with the keyboard', async () => {
    const onAction = vi.fn();
    render(<WithAction onAction={onAction} />);

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');

    expect(onAction).toHaveBeenCalledTimes(2);
  });
});
