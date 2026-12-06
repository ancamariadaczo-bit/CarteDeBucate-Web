import type { IconDrawing } from './IconDrawing';
import { icons, type IconName } from './icons';

const iconSizeClasses = {
  16: 'size-4',
  18: 'size-4.5',
  20: 'size-5',
  22: 'size-5.5',
  28: 'size-7',
} as const;

const defaultStrokeWidth = 1.6;

export interface IconProps {
  name: IconName;
  size: keyof typeof iconSizeClasses;
}

/**
 * Draws one icon. Screen readers skip it, because the button or field around
 * the icon already says what it does, for example "Închide" on a close button.
 */
export function Icon({ name, size }: IconProps) {
  const {
    shapes,
    strokeWidth = defaultStrokeWidth,
    isFilled = false,
  }: IconDrawing = icons[name];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={iconSizeClasses[size]}
      fill={isFilled ? 'currentColor' : 'none'}
      stroke={isFilled ? 'none' : 'currentColor'}
      strokeWidth={isFilled ? undefined : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes.map((shape) =>
        'd' in shape ? (
          <path key={shape.d} d={shape.d} />
        ) : (
          <circle
            key={`${String(shape.cx)} ${String(shape.cy)}`}
            cx={shape.cx}
            cy={shape.cy}
            r={shape.r}
          />
        ),
      )}
    </svg>
  );
}
