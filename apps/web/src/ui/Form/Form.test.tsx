import { composeStories } from '@storybook/react-vite';
import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Form, TextField } from '..';
import * as stories from './Form.stories';

const { ApiMistakes } = composeStories(stories);

function describedBy(element: HTMLElement) {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent)
    .join(' ');
}

describe('Form', () => {
  it('hands the named values to onSubmit and keeps the browser on the page', () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <TextField
          type="text"
          label="Titlu"
          name="title"
          defaultValue="Sarmale"
        />
      </Form>,
    );
    const form = screen.getByRole('textbox').closest('form') as HTMLFormElement;
    const submit = createEvent.submit(form);

    fireEvent(form, submit);

    expect(submit.defaultPrevented).toBe(true);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const values = onSubmit.mock.calls[0]?.[0] as FormData;
    expect(values.get('title')).toBe('Sarmale');
  });

  it("puts each of the API's messages on the field with that name", () => {
    render(<ApiMistakes />);

    const email = screen.getByRole('textbox');
    expect(email.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(email)).toContain('Există deja un cont');
    const password = screen.getByLabelText('Parolă');
    expect(describedBy(password)).toContain('cel puțin 8 caractere');
  });

  it("drops a field's message once the person changes that field", () => {
    render(<ApiMistakes />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'alta@exemplu.ro' },
    });

    expect(screen.getByRole('textbox').hasAttribute('aria-invalid')).toBe(
      false,
    );
    expect(screen.getByLabelText('Parolă').getAttribute('aria-invalid')).toBe(
      'true',
    );
  });

  it("leaves a required field to the API instead of the browser's own check", () => {
    render(
      <Form onSubmit={vi.fn()}>
        <TextField type="email" label="E-mail" name="email" isRequired />
      </Form>,
    );

    const input = screen.getByRole('textbox');
    expect(input.hasAttribute('required')).toBe(false);
    expect(input.getAttribute('aria-required')).toBe('true');
  });
});
