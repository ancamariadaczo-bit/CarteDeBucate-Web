import type { ReactNode } from 'react';
import { SwitchButton, SwitchField } from 'react-aria-components';

/**
 * React Aria 1.23 splits its switch into SwitchField, which holds the state,
 * and SwitchButton, the label a person presses. React Aria marks that label as
 * selected, hovered, focused or disabled, so the label carries `group` and the
 * track and knob follow it with the group- variants. The knob slides 26 px
 * with a transform, because a change of position by layout cannot be animated;
 * with reduced motion on it moves without sliding.
 */
const switchClasses = {
  label:
    'group inline-flex min-h-target items-center gap-3 text-body text-ink disabled:text-off-text',
  track:
    'inline-flex shrink-0 items-center w-switch h-switch px-0.75 rounded-pill border border-ink bg-paper transition-colors outline-ink outline-offset-2 group-hover:bg-paper-hover group-selected:bg-ink group-focus-visible:outline-2 group-disabled:bg-off group-disabled:border-line group-selected:group-disabled:bg-off-text group-selected:group-disabled:border-off-text',
  knob: 'size-knob rounded-full bg-paper border border-ink transition-colors motion-safe:transition group-selected:translate-x-6.5 group-selected:border-0 group-disabled:border-line',
};

export interface SwitchProps {
  /** The label beside the switch, already translated. */
  children: ReactNode;
  isSelected?: boolean;
  onChange?: (isSelected: boolean) => void;
  isDisabled?: boolean;
}

/** An on and off switch with its label on the right. */
export function Switch({
  children,
  isSelected,
  onChange,
  isDisabled,
}: SwitchProps) {
  return (
    <SwitchField
      isSelected={isSelected}
      onChange={onChange}
      isDisabled={isDisabled}
    >
      <SwitchButton className={switchClasses.label}>
        <span className={switchClasses.track} aria-hidden="true">
          <span className={switchClasses.knob} />
        </span>
        {children}
      </SwitchButton>
    </SwitchField>
  );
}
