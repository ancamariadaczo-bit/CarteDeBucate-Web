import type { ReactNode } from 'react';
import { Heading as AriaHeading } from 'react-aria-components';

export interface HeadingProps {
  level: 1 | 2 | 3;
  look: 'display' | 'title' | 'heading';
  children: ReactNode;
  /**
   * Set to "title" when the heading names a dialog. React Aria's Dialog then
   * ties it to the dialog, so screen readers say the title when it opens.
   */
  slot?: 'title';
}

const headingClasses = {
  display: 'text-display text-ink',
  title: 'text-title text-ink',
  heading: 'text-heading text-ink',
};

/**
 * Built on React Aria's Heading rather than a plain h1 to h3, so a dialog can
 * use it as its title.
 */
export function Heading({ level, look, children, slot }: HeadingProps) {
  return (
    <AriaHeading level={level} slot={slot} className={headingClasses[look]}>
      {children}
    </AriaHeading>
  );
}
