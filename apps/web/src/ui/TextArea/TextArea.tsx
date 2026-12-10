import {
  FieldError,
  Label,
  Text as AriaText,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
} from 'react-aria-components';

/**
 * The look of TextField with a taller box. The edge grows from 1 to 2 px in
 * use and in a mistake, so the padding shrinks by the same pixel on every
 * side and the text does not move.
 */
const textAreaClasses = {
  field: 'flex flex-col gap-1.5',
  label: 'text-small font-medium text-ink',
  labelDisabled: 'text-small font-medium text-off-text',
  input:
    'min-h-24 py-3 px-3.5 rounded-field border border-ink bg-paper text-field text-ink placeholder:text-off-text outline-none transition-colors focus:border-2 focus:py-2.75 focus:px-3.25 invalid:border-2 invalid:border-red invalid:py-2.75 invalid:px-3.25 disabled:bg-off disabled:border-line disabled:text-off-text',
  description: 'text-small text-grey',
  error: 'text-small text-red',
};

export interface TextAreaProps {
  /** The name shown above the box, already translated. */
  label: string;
  /** Shown under the box and marks the field as a mistake while set. */
  errorMessage?: string;
  /** Help text under the box. It gives way to a mistake while one shows. */
  description?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Inside a Form, the API's message for this name shows like errorMessage. */
  name?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  autoComplete?: string;
  placeholder?: string;
  /** How many lines tall the box is. Longer text scrolls inside it. */
  rows?: number;
}

/**
 * A labelled box for text over several lines, such as ingredients, steps
 * and notes. Keyboard focus shows as a thicker edge, as on TextField.
 */
export function TextArea({
  label,
  errorMessage,
  description,
  value,
  defaultValue,
  onChange,
  name,
  isRequired,
  isDisabled,
  autoComplete,
  placeholder,
  rows = 4,
}: TextAreaProps) {
  return (
    <AriaTextField
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      name={name}
      isRequired={isRequired}
      isDisabled={isDisabled}
      isInvalid={errorMessage === undefined ? undefined : true}
      autoComplete={autoComplete}
      className={textAreaClasses.field}
    >
      {({ isInvalid }) => (
        <>
          <Label
            className={
              isDisabled ? textAreaClasses.labelDisabled : textAreaClasses.label
            }
          >
            {label}
          </Label>
          <AriaTextArea
            rows={rows}
            placeholder={placeholder}
            className={textAreaClasses.input}
          />
          {description && !isInvalid && (
            <AriaText
              slot="description"
              className={textAreaClasses.description}
            >
              {description}
            </AriaText>
          )}
          <FieldError className={textAreaClasses.error}>
            {errorMessage}
          </FieldError>
        </>
      )}
    </AriaTextField>
  );
}
