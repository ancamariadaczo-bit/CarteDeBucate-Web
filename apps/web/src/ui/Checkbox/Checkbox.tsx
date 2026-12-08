import type { ReactNode } from 'react';
import { CheckboxButton, CheckboxField } from 'react-aria-components';

/**
 * React Aria puts the selected, hovered, focus and disabled states on the
 * label (CheckboxButton), so the label is the group and the parts inside
 * follow it with the group- variants.
 */
const checkboxClasses =
  'group inline-flex min-h-target items-center gap-3.5 text-body text-ink disabled:selected:text-off-text';

/**
 * The focus ring sits on a wrapper around the drawing, because the circle's
 * 1.2 px edge is drawn in the SVG and is not a width Tailwind has.
 */
const tickClasses =
  'inline-flex size-tick shrink-0 rounded-full outline-ink outline-offset-2 group-focus-visible:outline-2';

/**
 * A tick that is on and cannot be changed keeps its on shape, and its fill
 * turns from ink to the grey of things that are not available, so the paper
 * check stays readable.
 */
const circleClasses =
  'fill-paper stroke-ink transition-colors group-hover:fill-tint group-selected:fill-ink group-selected:stroke-ink group-disabled:fill-off group-disabled:stroke-line group-disabled:group-selected:fill-off-text group-disabled:group-selected:stroke-off-text';

const checkClasses = 'hidden stroke-paper group-selected:block';

export interface CheckboxProps {
  /** The label beside the tick, already translated. */
  children: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  onChange?: (isSelected: boolean) => void;
  isDisabled?: boolean;
}

/**
 * A round tick with its label, for ingredients and steps. Turning a ticked
 * ingredient grey is the screen's job, not the tick's.
 */
export function Checkbox({
  children,
  isSelected,
  defaultSelected,
  onChange,
  isDisabled,
}: CheckboxProps) {
  return (
    <CheckboxField
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
    >
      <CheckboxButton className={checkboxClasses}>
        <span className={tickClasses}>
          <svg aria-hidden="true" viewBox="0 0 26 26" className="size-tick">
            <circle
              cx="13"
              cy="13"
              r="12"
              strokeWidth="1.2"
              className={circleClasses}
            />
            <path
              d="m7.5 13.5 3.8 3.8 7.2-8"
              fill="none"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={checkClasses}
            />
          </svg>
        </span>
        {children}
      </CheckboxButton>
    </CheckboxField>
  );
}
