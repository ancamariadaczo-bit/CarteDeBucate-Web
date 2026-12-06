import type { ReactNode } from 'react';
import { Heading as AriaHeading } from 'react-aria-components';

export interface HeadingProps {
  level: 1 | 2 | 3;
  look: 'display' | 'title' | 'heading';
  children: ReactNode;
}

const headingClasses = {
  display: 'text-display text-ink',
  title: 'text-title text-ink',
  heading: 'text-heading text-ink',
};

// React Aria's Heading, so a Dialog can take it as its title.
export function Heading({ level, look, children }: HeadingProps) {
  return (
    <AriaHeading level={level} className={headingClasses[look]}>
      {children}
    </AriaHeading>
  );
}
