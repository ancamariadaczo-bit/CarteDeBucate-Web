import type { ReactNode } from 'react';
import { Link as AriaLink } from 'react-aria-components';

const linkLookClasses = {
  underlined:
    'rounded-focus text-ink font-medium underline decoration-1 underline-offset-4 outline-ink outline-offset-2 hover:decoration-2 focus-visible:outline-2',
  bare: 'rounded-focus outline-ink outline-offset-2 focus-visible:outline-2',
};

export interface LinkProps {
  href: string;
  /** The words of the link, already translated, or for the bare look the whole row, tile or top-bar item. */
  children: ReactNode;
  /** Bare leaves the look to what is inside, such as a whole recipe row or tile. */
  look?: keyof typeof linkLookClasses;
  /** Opens the page in a new tab, cut off from this one, so the page cannot reach back into the app. */
  isExternal?: boolean;
}

/**
 * Goes through the app's router when the app is wrapped in RouterProvider,
 * and loads the whole page otherwise. Never colour alone: the underlined look
 * always keeps its line, so a link is told apart from text without colour.
 */
export function Link({
  href,
  children,
  look = 'underlined',
  isExternal = false,
}: LinkProps) {
  return (
    <AriaLink
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      className={linkLookClasses[look]}
    >
      {children}
    </AriaLink>
  );
}
