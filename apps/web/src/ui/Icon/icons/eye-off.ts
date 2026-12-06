import type { IconDrawing } from '../IconDrawing';
import { eye } from './eye';

/** The eye with a line through it. */
export const eyeOff: IconDrawing = {
  shapes: [...eye.shapes, { d: 'M4.5 4.5l15 15' }],
};
