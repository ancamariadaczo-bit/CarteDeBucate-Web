import { useState } from 'react';
import {
  Button as AriaButton,
  FieldError,
  Group,
  Input,
  Label,
  Text as AriaText,
  TextField as AriaTextField,
} from 'react-aria-components';
import { Icon } from '../Icon/Icon';

/**
 * The edge grows from 1 to 2 px in use and in a mistake, so the padding
 * shrinks by the same pixel and the text does not move.
 */
const textFieldClasses = {
  field: 'flex flex-col gap-1.5',
  label: 'text-small font-medium text-ink',
  labelDisabled: 'text-small font-medium text-off-text',
  input:
    'h-field px-3.5 rounded-field border border-ink bg-paper text-field text-ink placeholder:text-off-text outline-none transition-colors focus:border-2 focus:px-3.25 invalid:border-2 invalid:border-red invalid:px-3.25 disabled:bg-off disabled:border-line disabled:text-off-text',
  description: 'text-small text-grey',
  error: 'text-small text-red',
};

/**
 * With a password the edge belongs to the group around the input and the eye
 * button, so the button sits inside the edge.
 */
const passwordClasses = {
  box: 'flex items-center h-field pl-3.5 pr-0.5 rounded-field border border-ink bg-paper transition-colors focus-within:border-2 focus-within:pl-3.25 focus-within:pr-0.25 invalid:border-2 invalid:border-red invalid:pl-3.25 invalid:pr-0.25 disabled:bg-off disabled:border-line',
  input:
    'flex-1 min-w-0 h-full text-field text-ink placeholder:text-off-text outline-none disabled:text-off-text',
  eye: 'flex items-center justify-center size-target rounded-full text-ink transition-colors hover:bg-paper-hover outline-ink outline-offset-2 focus-visible:outline-2 disabled:text-off-text',
};

type TextFieldType = 'text' | 'email' | 'password' | 'url';

interface CommonProps {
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
}

/**
 * The spoken names of the eye button come only with a password, so a screen
 * cannot forget them there or pass them to a field that has no eye.
 */
export type TextFieldProps = CommonProps &
  (
    | { type: Exclude<TextFieldType, 'password'> }
    | {
        type: 'password';
        /** Spoken name of the eye while the password is hidden, for example "Arată parola". */
        showPasswordLabel: string;
        /** Spoken name of the eye while the password shows, for example "Ascunde parola". */
        hidePasswordLabel: string;
      }
  );

/**
 * A labelled text box. Keyboard focus shows as a thicker edge, not as the
 * ring, as the design page draws it.
 */
export function TextField(props: TextFieldProps) {
  const {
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
  } = props;

  return (
    <AriaTextField
      type={props.type === 'password' ? undefined : props.type}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      name={name}
      isRequired={isRequired}
      isDisabled={isDisabled}
      isInvalid={errorMessage === undefined ? undefined : true}
      autoComplete={autoComplete}
      className={textFieldClasses.field}
    >
      {({ isInvalid }) => (
        <>
          <Label
            className={
              isDisabled
                ? textFieldClasses.labelDisabled
                : textFieldClasses.label
            }
          >
            {label}
          </Label>
          {props.type === 'password' ? (
            <PasswordBox
              placeholder={placeholder}
              isInvalid={isInvalid}
              isDisabled={isDisabled}
              showPasswordLabel={props.showPasswordLabel}
              hidePasswordLabel={props.hidePasswordLabel}
            />
          ) : (
            <Input
              placeholder={placeholder}
              className={textFieldClasses.input}
            />
          )}
          {description && !isInvalid && (
            <AriaText
              slot="description"
              className={textFieldClasses.description}
            >
              {description}
            </AriaText>
          )}
          <FieldError className={textFieldClasses.error}>
            {errorMessage}
          </FieldError>
        </>
      )}
    </AriaTextField>
  );
}

interface PasswordBoxProps {
  placeholder?: string;
  isInvalid: boolean;
  isDisabled?: boolean;
  showPasswordLabel: string;
  hidePasswordLabel: string;
}

function PasswordBox({
  placeholder,
  isInvalid,
  isDisabled,
  showPasswordLabel,
  hidePasswordLabel,
}: PasswordBoxProps) {
  const [isShown, setIsShown] = useState(false);

  return (
    <Group
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      className={passwordClasses.box}
    >
      <Input
        type={isShown ? 'text' : 'password'}
        placeholder={placeholder}
        className={passwordClasses.input}
      />
      <AriaButton
        aria-label={isShown ? hidePasswordLabel : showPasswordLabel}
        isDisabled={isDisabled}
        onPress={() => {
          setIsShown((shown) => !shown);
        }}
        className={passwordClasses.eye}
      >
        <Icon name={isShown ? 'eye-off' : 'eye'} size={20} />
      </AriaButton>
    </Group>
  );
}
