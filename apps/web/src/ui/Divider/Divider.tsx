export type DividerProps = {
  kind: 'structure' | 'row';
};

const dividerClasses = {
  structure: 'border-0 border-t border-ink',
  row: 'border-0 border-t border-line',
};

export function Divider({ kind }: DividerProps) {
  return <hr className={dividerClasses[kind]} />;
}
