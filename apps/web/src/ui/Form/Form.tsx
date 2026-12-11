import type { ReactNode, SyntheticEvent } from 'react';
import { Form as AriaForm } from 'react-aria-components';

export type FormProps = {
  /**
   * The API's messages by field name, for example
   * `{ email: 'Adresa este deja folosită.' }`. Each one shows under the field
   * with that name until the person changes that field and leaves it. A
   * message that belongs to no field goes in a ProblemMessage the screen
   * places above the form. Keep the same object until the next answer from
   * the API: a new object, even with the same messages, brings back the
   * messages the person has already cleared.
   */
  validationErrors?: Record<string, string | string[]>;
  /** Called with the values of the named fields when the form is sent. */
  onSubmit: (values: FormData) => void;
  children: ReactNode;
};

/**
 * A form whose mistakes come from the API. The browser's own checks and their
 * bubbles are turned off for every field inside, because the bubbles speak the
 * browser's language, not the app's: only the API's messages and each field's
 * errorMessage show. The app never loads a new page on sending, so the form
 * stops the browser from doing so and hands the values to onSubmit.
 */
export function Form({ validationErrors, onSubmit, children }: FormProps) {
  function send(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget));
  }

  return (
    <AriaForm
      validationBehavior="aria"
      validationErrors={validationErrors}
      onSubmit={send}
    >
      {children}
    </AriaForm>
  );
}
