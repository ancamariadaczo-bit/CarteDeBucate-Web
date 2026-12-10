import type { ReactNode } from 'react';

/** The spacing steps of the design, as class numbers of the 4 px unit: 4, 8, 12, 16, 24, 32, 44 and 56 px. */
type RowGap = 1 | 2 | 3 | 4 | 6 | 8 | 11 | 14;

export type RowProps = {
  gap: RowGap;
  /** Lets the items flow onto the next line when they do not fit, as in a row of chips. */
  wrap?: boolean;
  /** Baseline lines up the first line of text of items in different type sizes. */
  align?: 'center' | 'baseline';
  children: ReactNode;
};

/**
 * Each gap class is written out in full, because Tailwind only makes the
 * classes it finds whole in the code and would miss a name built from a number.
 */
const gapClasses: Record<RowGap, string> = {
  1: 'gap-1',
  2: 'gap-2',
  3: 'gap-3',
  4: 'gap-4',
  6: 'gap-6',
  8: 'gap-8',
  11: 'gap-11',
  14: 'gap-14',
};

const alignClasses = {
  center: 'items-center',
  baseline: 'items-baseline',
};

const rowClasses = 'flex flex-row';

const wrapClasses = 'flex-wrap';

export function Row({
  gap,
  wrap = false,
  align = 'center',
  children,
}: RowProps) {
  const classes = [rowClasses, alignClasses[align], gapClasses[gap]];
  if (wrap) {
    classes.push(wrapClasses);
  }
  return <div className={classes.join(' ')}>{children}</div>;
}
