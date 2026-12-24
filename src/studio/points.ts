import type { Step } from './types';

/** Points closer together than this add nothing the eye can see. */
const MIN_DISTANCE = 0.002;
/** The server takes 8000 numbers for one step, which is 4000 points. */
export const MAX_NUMBERS = 8000;

/** Four decimals are finer than one pixel. Points far outside the photo are pulled back to its edge. */
const tidy = (value: number) =>
  Math.round(Math.min(1.5, Math.max(-0.5, value)) * 10_000) / 10_000;

/** Adds a point to x, y, x, y… and skips it when it is almost where the last one was. */
export function addPoint(points: number[], x: number, y: number): number[] {
  const [lastX, lastY] = points.slice(-2);
  if (
    points.length &&
    Math.hypot(x - lastX, y - lastY) < MIN_DISTANCE
  )
    return points;
  if (points.length >= MAX_NUMBERS) return points;
  return [...points, tidy(x), tidy(y)];
}

/** Turns fractions of the photo into pixels. */
export const toPixels = (points: number[], width: number, height: number) =>
  points.map((value, i) => value * (i % 2 ? height : width));

export const isMarked = (steps: Step[]) => steps.some((s) => s.mode === 'add');
