import type { Finish } from '../api/types';

/**
 * LIGHTING. The paint takes its light from the photo: where the old wall was in shadow,
 * the new colour gets darker by the same amount. Day and night light can be added here later,
 * because nothing else in the editor knows about light.
 */
const FINISHES: Record<Finish, { contrast: number; max: number; shine: number }> =
  {
    matte: { contrast: 0.9, max: 1.15, shine: 0 },
    satin: { contrast: 1, max: 1.3, shine: 40 },
    glossy: { contrast: 1.15, max: 1.5, shine: 110 },
  };

export interface LightTable {
  /** How much of the paint colour is left, for each brightness 0 to 255 of the photo. */
  factor: Float32Array;
  /** White light added on top, for shiny paint. */
  shine: Float32Array;
}

/** `normal` is the usual brightness of this wall in the photo. Paint there has its true colour. */
export function lightTable(
  normal: number,
  finish: Finish,
  brightness: number,
): LightTable {
  const { contrast, max, shine } = FINISHES[finish];
  // A very dark wall would otherwise turn small differences into bright spots.
  const base = Math.max(normal, 24);
  const table: LightTable = {
    factor: new Float32Array(256),
    shine: new Float32Array(256),
  };
  for (let light = 0; light < 256; light++) {
    const ratio = light / base;
    table.factor[light] = Math.min(max, ratio ** contrast) * brightness;
    table.shine[light] = Math.max(0, Math.min(1, ratio - 1)) * shine;
  }
  return table;
}

/** The brightness that 60% of the wall stays below. Lamps and dark corners do not move it much. */
export function normalLight(histogram: ArrayLike<number>): number {
  let total = 0;
  for (let i = 0; i < 256; i++) total += histogram[i];
  if (!total) return 128;
  let seen = 0;
  for (let i = 0; i < 256; i++) {
    seen += histogram[i];
    if (seen >= total * 0.6) return i;
  }
  return 255;
}
