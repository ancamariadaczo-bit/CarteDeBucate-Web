import type { ReactNode } from 'react';
import {
  Button as AriaButton,
  Link as AriaLink,
  ProgressBar as AriaProgressBar,
  type ButtonProps as AriaButtonProps,
} from 'react-aria-components';
import { Icon, type IconProps } from '../Icon/Icon';
import type { IconName } from '../Icon/icons';
import { PendingRing } from './PendingRing';

/**
 * The plain button keeps its own padding, edge and corners, so the shape, size
 * and variant lists never hold two classes for the same property.
 */
const buttonShapeClasses =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors outline-ink outline-offset-2 focus-visible:outline-2';

const buttonSizeClasses = {
  default: 'h-control text-button',
  large: 'h-control-phone text-button-large',
  'large-on-phone':
    'h-control-phone text-button-large desk:h-control desk:text-button',
};

const buttonPaddingClasses = {
  default: 'px-5',
  large: 'px-7.5',
  'large-on-phone': 'px-7.5 desk:px-5',
};

const buttonVariantClasses = {
  main: 'rounded-pill border border-ink bg-ink text-paper hover:bg-ink-hover pressed:bg-ink-pressed disabled:border-line disabled:bg-off disabled:text-off-text',
  outline:
    'rounded-pill border border-ink bg-paper text-ink hover:bg-paper-hover pressed:bg-paper-pressed disabled:border-line disabled:text-off-text',
  danger:
    'rounded-pill border border-red bg-paper text-red hover:bg-red-hover pressed:bg-red-pressed disabled:border-line disabled:text-off-text',
  plain:
    'rounded-focus px-1.5 text-ink underline decoration-1 underline-offset-4 hover:decoration-2 pressed:text-grey disabled:text-off-text disabled:no-underline',
};

/** Keeps the box around the ring as tall as the ring, not as a line of text. */
const pendingClasses = 'flex';

/**
 * The design gives no icon size for a large-on-phone button on a desktop, and
 * an icon has one size, so it keeps the phone's 18.
 */
const iconSizes = {
  default: 16,
  large: 18,
  'large-on-phone': 18,
} as const satisfies Record<ButtonSize, IconProps['size']>;

type ButtonVariant = keyof typeof buttonVariantClasses;
type ButtonSize = keyof typeof buttonSizeClasses;

export interface ButtonProps {
  /** The text on the button, already translated. */
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** An icon shown before the text. */
  icon?: IconName;
  /** Turns the button into a link that looks the same, for going to another page. */
  href?: string;
  /** With href: opens the page in a new tab, cut off from this one. */
  isExternal?: boolean;
  onPress?: () => void;
  isDisabled?: boolean;
  /**
   * The app is working on this press: the waiting ring takes the place of the
   * icon, a second press does nothing and screen readers hear pendingLabel.
   * Only for a button; a link (href) has no waiting state and ignores it.
   */
  isPending?: boolean;
  /**
   * What screen readers hear while the button waits, already translated, for
   * example "Se salvează rețeta". Give it whenever isPending can be true.
   */
  pendingLabel?: string;
  /** Takes the keyboard focus when it appears, for example the safe choice in a question. */
  autoFocus?: boolean;
  type?: AriaButtonProps['type'];
  /**
   * The id of the form this button sends when it sits outside that form,
   * for example a save button in a dialog's footer under the recipe form.
   */
  form?: string;
}

/**
 * A pill button in one of four looks. A parent that stretches it, such as a
 * column of a Stack, makes it fill the row, so it has no width of its own.
 */
export function Button({
  children,
  variant = 'outline',
  size = 'default',
  icon,
  href,
  isExternal = false,
  onPress,
  isDisabled,
  isPending = false,
  pendingLabel,
  autoFocus,
  type,
  form,
}: ButtonProps) {
  const className = [
    buttonShapeClasses,
    buttonSizeClasses[size],
    ...(variant === 'plain' ? [] : [buttonPaddingClasses[size]]),
    buttonVariantClasses[variant],
  ].join(' ');
  if (href !== undefined) {
    return (
      <AriaLink
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        onPress={onPress}
        isDisabled={isDisabled}
        className={className}
      >
        {icon && <Icon name={icon} size={iconSizes[size]} />}
        {children}
      </AriaLink>
    );
  }

  return (
    <AriaButton
      onPress={onPress}
      isDisabled={isDisabled}
      isPending={isPending}
      autoFocus={autoFocus}
      type={type}
      form={form}
      className={className}
    >
      {isPending ? (
        <AriaProgressBar
          aria-label={pendingLabel}
          isIndeterminate
          className={pendingClasses}
        >
          <PendingRing />
        </AriaProgressBar>
      ) : (
        icon && <Icon name={icon} size={iconSizes[size]} />
      )}
      {children}
    </AriaButton>
  );
}
