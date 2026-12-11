import {
  Group,
  Input,
  Label,
  NumberField as AriaNumberField,
  Text as AriaText,
} from 'react-aria-components';
import { IconButton } from '../IconButton/IconButton';

/**
 * The value has no edge at rest. Under the pointer it gets the light fill of
 * a button, so people see they can click it and type. Its box keeps a fixed
 * size, so the 2 px edge that shows while someone types draws inside it and
 * nothing moves.
 */
const numberFieldClasses = {
  field: 'flex flex-col gap-1.5',
  label: 'text-small font-medium text-ink',
  stepper: 'flex items-center gap-2.5',
  value:
    'w-11 h-control rounded-field bg-paper text-center text-reading text-ink tabular-nums outline-none transition-colors hover:bg-paper-hover focus:border-2 focus:border-ink',
  description: 'text-small text-grey',
};

export interface NumberFieldProps {
  /** The name shown above the stepper, already translated. */
  label: string;
  /**
   * Spoken name of the minus button, for example "Mai puține". React Aria
   * reads the label after it, so a screen reader says "Mai puține Porții".
   */
  decrementLabel: string;
  /** Spoken name of the plus button, for example "Mai multe". */
  incrementLabel: string;
  /** Help text under the stepper. */
  description?: string;
  value?: number;
  /** Called with the new number, or NaN when the value was emptied. */
  onChange?: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
}

/**
 * A number with a minus and a plus button, such as the servings of a recipe.
 * The number can also be typed. A button turns off at minValue or maxValue.
 */
export function NumberField({
  label,
  decrementLabel,
  incrementLabel,
  description,
  value,
  onChange,
  minValue,
  maxValue,
  step,
}: NumberFieldProps) {
  return (
    <AriaNumberField
      value={value}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      className={numberFieldClasses.field}
    >
      <Label className={numberFieldClasses.label}>{label}</Label>
      <Group className={numberFieldClasses.stepper}>
        <IconButton slot="decrement" icon="minus" label={decrementLabel} />
        <Input className={numberFieldClasses.value} />
        <IconButton slot="increment" icon="plus" label={incrementLabel} />
      </Group>
      {description && (
        <AriaText slot="description" className={numberFieldClasses.description}>
          {description}
        </AriaText>
      )}
    </AriaNumberField>
  );
}
