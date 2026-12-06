type IconShape = { d: string } | { cx: number; cy: number; r: number };

export interface IconDrawing {
  shapes: readonly IconShape[];
  strokeWidth?: number;
  /** Draws the shapes as filled dots instead of lines, as in the more and grip icons. */
  isFilled?: boolean;
}

const eyeShapes = [
  {
    d: 'M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z',
  },
  { cx: 12, cy: 12, r: 3 },
] as const;

/** The drawing of each icon, copied from the design boards. The numbers are positions on a 24 by 24 grid. */
export const icons = {
  plus: { shapes: [{ d: 'M12 5v14M5 12h14' }] },
  back: { shapes: [{ d: 'M14.5 5.5 8 12l6.5 6.5' }] },
  'chevron-down': {
    shapes: [{ d: 'm6.5 9.5 5.5 5.5 5.5-5.5' }],
    strokeWidth: 1.8,
  },
  search: { shapes: [{ cx: 11, cy: 11, r: 7 }, { d: 'm20 20-3.5-3.5' }] },
  check: { shapes: [{ d: 'm5.5 12.5 4.2 4.2 8.8-9.4' }], strokeWidth: 2 },
  more: {
    shapes: [
      { cx: 5, cy: 12, r: 1.6 },
      { cx: 12, cy: 12, r: 1.6 },
      { cx: 19, cy: 12, r: 1.6 },
    ],
    isFilled: true,
  },
  print: {
    shapes: [
      {
        d: 'M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2',
      },
      { d: 'M7 14h10v6H7z' },
    ],
  },
  minus: { shapes: [{ d: 'M5 12h14' }] },
  close: { shapes: [{ d: 'M6 6l12 12M18 6 6 18' }] },
  grip: {
    shapes: [
      { cx: 9, cy: 6, r: 1.5 },
      { cx: 15, cy: 6, r: 1.5 },
      { cx: 9, cy: 12, r: 1.5 },
      { cx: 15, cy: 12, r: 1.5 },
      { cx: 9, cy: 18, r: 1.5 },
      { cx: 15, cy: 18, r: 1.5 },
    ],
    isFilled: true,
  },
  upload: {
    shapes: [{ d: 'M12 16V5M7.5 9.5 12 5l4.5 4.5M5 19h14' }],
    strokeWidth: 1.4,
  },
  file: {
    shapes: [
      { d: 'M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z' },
      { d: 'M14 3.5v4h4' },
    ],
    strokeWidth: 1.4,
  },
  eye: { shapes: eyeShapes },
  'eye-off': { shapes: [...eyeShapes, { d: 'M4.5 4.5l15 15' }] },
} as const satisfies Record<string, IconDrawing>;

export type IconName = keyof typeof icons;
