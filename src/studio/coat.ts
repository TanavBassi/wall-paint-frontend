import { context, createCanvas } from '../lib/image';
import { PATTERN_PATHS, TILE } from '../lib/patterns';
import type { Paint } from './types';

/**
 * COLOUR AND TEXTURE. Draws the flat coat of paint, without any light on it.
 * A new kind of texture only has to be drawn here.
 */

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Drawn larger than needed, so a big pattern stays sharp. */
const TILE_PIXELS = 200;

function drawnTile(paint: Paint) {
  const canvas = createCanvas(TILE_PIXELS, TILE_PIXELS);
  const ctx = context(canvas);
  ctx.fillStyle = paint.color1;
  ctx.fillRect(0, 0, TILE_PIXELS, TILE_PIXELS);
  if (paint.shape !== 'image') {
    ctx.scale(TILE_PIXELS / TILE, TILE_PIXELS / TILE);
    ctx.fillStyle = paint.color2;
    ctx.fill(new Path2D(PATTERN_PATHS[paint.shape]));
  }
  return canvas;
}

/** `box` is the part of the photo the wall covers, and `picture` the image of an "image" pattern. */
export function drawCoat(
  ctx: CanvasRenderingContext2D,
  paint: Paint,
  box: Box,
  photoWidth: number,
  picture?: HTMLImageElement,
) {
  ctx.fillStyle = paint.color1;
  ctx.fillRect(0, 0, box.width, box.height);

  if (paint.type === 'dual') {
    const far = box.width + box.height;
    ctx.save();
    ctx.translate(box.width / 2, box.height * paint.split);
    ctx.rotate((paint.angle * Math.PI) / 180);
    ctx.fillStyle = paint.color2;
    ctx.fillRect(-far, 0, far * 2, far * 2);
    ctx.restore();
  }

  if (paint.type === 'pattern') {
    const usePicture = paint.shape === 'image' && picture;
    const tile = usePicture ? picture : drawnTile(paint);
    const size = photoWidth * (usePicture ? 0.2 : 0.07) * paint.scale;
    const fill = ctx.createPattern(tile, 'repeat');
    if (!fill) return;
    fill.setTransform(
      new DOMMatrix().rotate(paint.angle).scale(size / tile.width),
    );
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, box.width, box.height);
  }
}
