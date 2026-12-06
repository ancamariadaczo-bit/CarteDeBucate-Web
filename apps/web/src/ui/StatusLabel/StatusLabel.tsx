/**
 * The design shows a recipe's status as small grey capital letters, never as a
 * coloured badge. Colour in this app is kept for the food drawings only.
 */
const statusLabelClasses = 'text-label text-grey uppercase';

export interface StatusLabelProps {
  children: string;
}

export function StatusLabel({ children }: StatusLabelProps) {
  return <span className={statusLabelClasses}>{children}</span>;
}
