import type { ReactNode } from 'react';

/** The spacing steps of the design, as class numbers of the 4 px unit: 4, 8, 12, 16, 24, 32, 44 and 56 px. */
type StackGap = 1 | 2 | 3 | 4 | 6 | 8 | 11 | 14;

export type StackProps = {
  gap: StackGap;
  children: ReactNode;
};

/**
 * Each gap class is written out in full, because Tailwind only makes the
 * classes it finds whole in the code and would miss a name built from a number.
 */
const gapClasses: Record<StackGap, string> = {
  1: 'gap-1',
  2: 'gap-2',
  3: 'gap-3',
  4: 'gap-4',
  6: 'gap-6',
  8: 'gap-8',
  11: 'gap-11',
  14: 'gap-14',
};

const stackClasses = 'flex flex-col';

export function Stack({ gap, children }: StackProps) {
  return <div className={`${stackClasses} ${gapClasses[gap]}`}>{children}</div>;
}
