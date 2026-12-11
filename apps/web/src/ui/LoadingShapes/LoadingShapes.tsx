import { useEffect, useState } from 'react';

/**
 * Quick loads show nothing, so the shapes wait this long before they appear
 * and a list that arrives sooner never flashes.
 */
const showAfterMs = 300;

/**
 * One class per row, so each row starts its breath 120 ms after the one above
 * it. The list is written out because a class built as `stagger-${index}`
 * makes no CSS and hides from the lint. A row past the end of the list takes
 * the last delay.
 */
const staggerClasses = [
  'stagger-0',
  'stagger-1',
  'stagger-2',
  'stagger-3',
  'stagger-4',
  'stagger-5',
  'stagger-6',
  'stagger-7',
  'stagger-8',
  'stagger-9',
];

const loadingShapesClasses = {
  label: 'sr-only',
  row: 'flex items-center gap-4 h-row border-b border-line animate-breathe',
  photo: 'size-row-photo rounded-full bg-tint',
  lines: 'flex-1 flex flex-col gap-2.5',
  title: 'h-4 w-31/50 rounded-full bg-tint',
  detail: 'h-3 w-19/50 rounded-full bg-tint',
};

export type LoadingShapesProps = {
  /** Spoken while loading, for example "Se încarcă rețetele". */
  label: string;
  /** How many recipe rows stand in for the list. */
  rows?: number;
};

/**
 * Grey recipe rows that stand where a list will be while it loads, so nothing
 * jumps when it arrives. They breathe in a slow wave down the list. Screen
 * readers hear the label and that the section is busy, never the shapes.
 */
export function LoadingShapes({ label, rows = 6 }: LoadingShapesProps) {
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsShown(true);
    }, showAfterMs);
    return () => {
      clearTimeout(timer);
    };
  }, []);

  return (
    <div aria-busy="true">
      <span className={loadingShapesClasses.label}>{label}</span>
      {isShown && (
        <div aria-hidden="true">
          {Array.from({ length: rows }, (_, index) => (
            <div
              key={index}
              className={`${loadingShapesClasses.row} ${staggerClasses[Math.min(index, staggerClasses.length - 1)] ?? ''}`}
            >
              <div className={loadingShapesClasses.photo} />
              <div className={loadingShapesClasses.lines}>
                <div className={loadingShapesClasses.title} />
                <div className={loadingShapesClasses.detail} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
