type IconShape = { d: string } | { cx: number; cy: number; r: number };

/**
 * How one icon is drawn: lines (path data) and circles, placed on a 24 by 24
 * grid, copied from the design boards.
 */
export interface IconDrawing {
  shapes: readonly IconShape[];
  /** The line thickness when it differs from the usual 1.6. */
  strokeWidth?: number;
  /** Draws the shapes as filled dots instead of lines, as in the more and grip icons. */
  isFilled?: boolean;
}
