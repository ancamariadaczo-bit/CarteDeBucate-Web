import { Button as AriaButton } from 'react-aria-components';
import { Icon, type IconProps } from '../Icon/Icon';
import type { IconName } from '../Icon/icons';

const iconButtonClasses =
  'inline-flex items-center justify-center rounded-full border border-ink bg-paper text-ink transition-colors outline-ink outline-offset-2 hover:bg-paper-hover pressed:bg-paper-pressed focus-visible:outline-2 disabled:border-line disabled:text-off-text';

const iconButtonSizeClasses = {
  default: 'size-control',
  large: 'size-control-phone',
};

const iconButtonTextClasses = 'text-button';

const iconSizes = {
  default: 20,
  large: 22,
} as const satisfies Record<IconButtonSize, IconProps['size']>;

type IconButtonSize = keyof typeof iconButtonSizeClasses;

/**
 * A round button shows either an icon or one or two letters, never both, so
 * the two props exclude each other.
 */
type IconButtonContent =
  { icon: IconName; text?: never } | { text: string; icon?: never };

export type IconButtonProps = IconButtonContent & {
  /**
   * What a screen reader says for the button, already translated, for example
   * "Închide". It is required because the button shows no words of its own.
   */
  label: string;
  /** Large stands beside the main button on a phone. */
  size?: IconButtonSize;
  onPress?: () => void;
  isDisabled?: boolean;
  /**
   * Which button of a React Aria block this is, such as "decrement" in a
   * NumberField. That block then presses it and disables it at its limits.
   */
  slot?: string;
};

/**
 * A round button with an icon, or with one or two letters such as the
 * initial on the account button. The label is its only spoken name, so the
 * letters are hidden from screen readers.
 */
export function IconButton({
  icon,
  text,
  label,
  size = 'default',
  onPress,
  isDisabled,
  slot,
}: IconButtonProps) {
  const className = [
    iconButtonClasses,
    iconButtonSizeClasses[size],
    ...(text === undefined ? [] : [iconButtonTextClasses]),
  ].join(' ');

  return (
    <AriaButton
      aria-label={label}
      onPress={onPress}
      isDisabled={isDisabled}
      slot={slot}
      className={className}
    >
      {icon === undefined ? (
        <span aria-hidden="true">{text}</span>
      ) : (
        <Icon name={icon} size={iconSizes[size]} />
      )}
    </AriaButton>
  );
}
