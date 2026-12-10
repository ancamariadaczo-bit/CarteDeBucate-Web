import { composeStories } from '@storybook/react-vite';
import { fireEvent, render, screen } from '@testing-library/react';
import { Form } from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import { TextField } from '..';
import * as stories from './TextField.stories';

const { Empty, WithHelp, Mistake, Disabled, Password, PasswordDisabled } =
  composeStories(stories);

function describedBy(element: HTMLElement) {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent)
    .join(' ');
}

describe('TextField', () => {
  it('is spoken by its label', () => {
    render(<Empty />);

    expect(
      screen.getByRole('textbox', { name: 'Adresă de e-mail' }),
    ).toBeTruthy();
  });

  it('names its help text', () => {
    render(<WithHelp />);

    expect(describedBy(screen.getByRole('textbox'))).toContain(
      'Îți trimitem aici linkul de confirmare',
    );
  });

  it('is invalid with an errorMessage and names that message instead of the help', () => {
    render(<Mistake />);

    const input = screen.getByRole('textbox');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(input)).toContain('Adresa nu pare corectă.');
    expect(describedBy(input)).not.toContain('Îți trimitem');
  });

  it('shows the message the API sent for its name inside a form', () => {
    render(
      <Form validationErrors={{ email: 'Adresa este deja folosită.' }}>
        <TextField type="email" label="E-mail" name="email" />
      </Form>,
    );

    const input = screen.getByRole('textbox');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(input)).toContain('Adresa este deja folosită.');
  });

  it('shows the message the API sent for a password inside a form', () => {
    render(
      <Form validationErrors={{ password: 'Parola este prea slabă.' }}>
        <TextField
          type="password"
          label="Parolă"
          name="password"
          showPasswordLabel="Arată parola"
          hidePasswordLabel="Ascunde parola"
        />
      </Form>,
    );

    const input = screen.getByLabelText('Parolă');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.parentElement?.hasAttribute('data-invalid')).toBe(true);
    expect(describedBy(input)).toContain('Parola este prea slabă.');
  });

  it('cannot be typed in when disabled', () => {
    render(<Disabled />);

    expect(screen.getByRole('textbox')).toHaveProperty('disabled', true);
  });

  it('hides the password until the eye is pressed, then names the eye for hiding it', () => {
    render(<Password />);
    const input = screen.getByLabelText('Parolă');
    expect(input.getAttribute('type')).toBe('password');

    fireEvent.click(screen.getByRole('button', { name: 'Arată parola' }));

    expect(input.getAttribute('type')).toBe('text');
    fireEvent.click(screen.getByRole('button', { name: 'Ascunde parola' }));
    expect(input.getAttribute('type')).toBe('password');
  });

  it('keeps the password hidden when disabled', () => {
    render(<PasswordDisabled />);

    fireEvent.click(screen.getByRole('button', { name: 'Arată parola' }));

    expect(screen.getByLabelText('Parolă').getAttribute('type')).toBe(
      'password',
    );
  });

  it('is invalid with an errorMessage on a password', () => {
    render(
      <TextField
        type="password"
        label="Parolă"
        showPasswordLabel="Arată parola"
        hidePasswordLabel="Ascunde parola"
        errorMessage="Prea scurtă."
      />,
    );

    const input = screen.getByLabelText('Parolă');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(input)).toContain('Prea scurtă.');
  });
});
