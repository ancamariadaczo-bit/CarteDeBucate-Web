const pendingRingClasses = 'size-4 animate-turn';

/**
 * The turning ring a Button shows while the app works on its press: a faint
 * full circle with a quarter arc on top, both in the text colour. It is the
 * only waiting sign for now; a later cooking animation replaces this file, and
 * Button stays as it is. Screen readers skip it, because React Aria already
 * tells them the button is busy.
 */
export function PendingRing() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={pendingRingClasses}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
    >
      <circle cx="8" cy="8" r="6.5" strokeOpacity={0.3} />
      <path d="M8 1.5A6.5 6.5 0 0 1 14.5 8" strokeLinecap="round" />
    </svg>
  );
}
