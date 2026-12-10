import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { Form } from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import { TextArea } from '..';
import * as stories from './TextArea.stories';

const { Empty, WithHelp, Mistake, Disabled } = composeStories(stories);

function describedBy(element: HTMLElement) {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent)
    .join(' ');
}

describe('TextArea', () => {
  it('is spoken by its label', () => {
    render(<Empty />);

    expect(screen.getByRole('textbox', { name: 'Ingrediente' })).toBeTruthy();
  });

  it('is four lines tall unless told otherwise', () => {
    render(
      <>
        <TextArea label="Pași" />
        <TextArea label="Note" rows={2} />
      </>,
    );

    expect(screen.getByLabelText('Pași').getAttribute('rows')).toBe('4');
    expect(screen.getByLabelText('Note').getAttribute('rows')).toBe('2');
  });

  it('names its help text', () => {
    render(<WithHelp />);

    expect(describedBy(screen.getByRole('textbox'))).toContain(
      'Scrie fiecare ingredient pe rândul lui',
    );
  });

  it('is invalid with an errorMessage and names that message instead of the help', () => {
    render(<Mistake />);

    const box = screen.getByRole('textbox');
    expect(box.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(box)).toContain('Adaugă cel puțin un ingredient');
    expect(describedBy(box)).not.toContain('Scrie fiecare');
  });

  it('shows the message the API sent for its name inside a form', () => {
    render(
      <Form validationErrors={{ notes: 'Notele sunt prea lungi.' }}>
        <TextArea label="Note" name="notes" />
      </Form>,
    );

    const box = screen.getByRole('textbox');
    expect(box.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(box)).toContain('Notele sunt prea lungi.');
  });

  it('cannot be typed in when disabled', () => {
    render(<Disabled />);

    expect(screen.getByRole('textbox')).toHaveProperty('disabled', true);
  });
});
