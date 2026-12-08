import type { ReactNode } from 'react';
import { Button } from 'react-aria-components';

const problemMessageClasses = {
  box: 'flex items-center justify-between gap-3 min-h-message py-3 px-4.5 rounded-message border border-red text-red text-message',
  action:
    'h-message-link px-1.5 rounded-focus text-red font-medium underline decoration-1 underline-offset-4 whitespace-nowrap transition-colors outline-ink outline-offset-2 hover:decoration-2 pressed:bg-red-hover focus-visible:outline-2',
};

export type ProblemMessageProps = {
  /** What went wrong, in the user's language. */
  children: ReactNode;
  /** The words of the way out, for example "Try again". The button shows only together with onAction. */
  actionLabel?: string;
  onAction?: () => void;
};

/**
 * A message that something went wrong, with an optional way out. Screen
 * readers announce it as soon as it appears, because it is an alert.
 */
export function ProblemMessage({
  children,
  actionLabel,
  onAction,
}: ProblemMessageProps) {
  return (
    <div role="alert" className={problemMessageClasses.box}>
      <p>{children}</p>
      {actionLabel && onAction && (
        <Button className={problemMessageClasses.action} onPress={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
