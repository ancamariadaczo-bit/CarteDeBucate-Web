// A status word is text in the label style, never a badge: the design keeps colour for the drawings.
const statusLabelClasses = 'text-label text-grey uppercase';

export interface StatusLabelProps {
  children: string;
}

export function StatusLabel({ children }: StatusLabelProps) {
  return <span className={statusLabelClasses}>{children}</span>;
}
