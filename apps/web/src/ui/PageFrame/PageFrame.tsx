import type { ReactNode } from 'react';

export type PageFrameProps = {
  children: ReactNode;
};

/**
 * The maximum width of 1200 px includes the side padding, so the content
 * itself is at most 1088 px wide on desktop.
 */
const pageFrameClasses = 'mx-auto w-full max-w-300 px-4 desk:px-14';

export function PageFrame({ children }: PageFrameProps) {
  return <div className={pageFrameClasses}>{children}</div>;
}
