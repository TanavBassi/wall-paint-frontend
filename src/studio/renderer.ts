import { context, createCanvas, fitInside } from '../lib/image';
import { luminance } from '../lib/color';
import { type Box, drawCoat } from './coat';
import { lightTable, normalLight } from './light';
import { isMarked, toPixels } from './points';
import type { Paint, Step, Wall } from './types';

interface Mask {
  box: Box;
  /** 0 to 255 for each pixel of the box: how much of it is wall. */
  alpha: Uint8Array;
  normal: number;
}

/** Draws the user's strokes and shapes, in order. "Erase" takes away what was there. */
function drawSteps(
  ctx: CanvasRenderingContext2D,
  steps: Step[],
  width: number,
  height: number,
) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const step of steps) {
    ctx.globalCompositeOperation =
      step.mode === 'add' ? 'source-over' : 'destination-out';
    const points = toPixels(step.points, width, height);
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    // Starting with the first point again turns a single tap into a dot.
    for (let i = 0; i < points.length; i += 2)
      ctx.lineTo(points[i], points[i + 1]);
    if (step.kind === 'polygon') {
      ctx.fill();
    } else {
      ctx.lineWidth = (step.size ?? 0.03) * width;
      ctx.stroke();
    }
  }
}

/**
 * Paints walls on a photo, in three separate layers:
 *   1. the mask: where the wall is (drawSteps)
 *   2. the coat: colour and texture (coat.ts)
 *   3. the light: shadows and shine from the photo (light.ts)
 * Everything happens in the browser. The server is never asked.
 */
export class DesignRenderer {
  readonly photo: HTMLCanvasElement;
  readonly width: number;
  readonly height: number;
  private readonly light: Uint8Array;
  // An edit makes a new list of steps, so the list itself says whether a mask is still right.
  private readonly masks = new WeakMap<Step[], Mask | null>();
  private readonly painted = new WeakMap<
    Step[],
    { paint: Paint; picture?: HTMLImageElement; canvas: HTMLCanvasElement }
  >();

  constructor(photo: ImageBitmap, maxSide: number) {
    const { width, height } = fitInside(photo.width, photo.height, maxSide);
    this.width = width;
    this.height = height;
    this.photo = createCanvas(width, height);
    const ctx = context(this.photo, true);
    ctx.drawImage(photo, 0, 0, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);
    this.light = new Uint8Array(width * height);
    for (let i = 0; i < this.light.length; i++)
      this.light[i] = luminance(
        data[i * 4],
        data[i * 4 + 1],
        data[i * 4 + 2],
      );
  }

  /** Draws the photo with all its painted walls on `target`. */
  render(
    target: HTMLCanvasElement,
    walls: Wall[],
    pictures: ReadonlyMap<string, HTMLImageElement>,
  ) {
    if (target.width !== this.width) target.width = this.width;
    if (target.height !== this.height) target.height = this.height;
    const ctx = context(target);
    ctx.drawImage(this.photo, 0, 0);
    for (const { steps, paint } of walls) {
      const mask = this.maskOf(steps);
      if (!mask) continue;
      const picture = paint.patternId
        ? pictures.get(paint.patternId)
        : undefined;
      ctx.drawImage(
        this.paintedWall(steps, mask, paint, picture),
        mask.box.x,
        mask.box.y,
      );
    }
  }

  private maskOf(steps: Step[]): Mask | null {
    let mask = this.masks.get(steps);
    if (mask === undefined) {
      mask = this.createMask(steps);
      this.masks.set(steps, mask);
    }
    return mask;
  }

  private createMask(steps: Step[]): Mask | null {
    if (!isMarked(steps)) return null;
    const { width, height, light } = this;
    const ctx = context(createCanvas(width, height), true);
    drawSteps(ctx, steps, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);

    let [left, top, right, bottom] = [width, height, -1, -1];
    const histogram = new Uint32Array(256);
    for (let y = 0, i = 0; y < height; y++) {
      for (let x = 0; x < width; x++, i++) {
        if (!data[i * 4 + 3]) continue;
        histogram[light[i]]++;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
    if (right < 0) return null;

    const box = {
      x: left,
      y: top,
      width: right - left + 1,
      height: bottom - top + 1,
    };
    const alpha = new Uint8Array(box.width * box.height);
    for (let y = 0, i = 0; y < box.height; y++)
      for (let x = 0; x < box.width; x++, i++)
        alpha[i] = data[((top + y) * width + left + x) * 4 + 3];
    return { box, alpha, normal: normalLight(histogram) };
  }

  private paintedWall(
    steps: Step[],
    { box, alpha, normal }: Mask,
    paint: Paint,
    picture?: HTMLImageElement,
  ): HTMLCanvasElement {
    const known = this.painted.get(steps);
    if (known?.paint === paint && known.picture === picture)
      return known.canvas;

    const canvas = known?.canvas ?? createCanvas(box.width, box.height);
    const ctx = context(canvas, true);
    drawCoat(ctx, paint, box, this.width, picture);
    const image = ctx.getImageData(0, 0, box.width, box.height);
    const { data } = image;
    const { factor, shine } = lightTable(
      normal,
      paint.finish,
      paint.brightness,
    );
    for (let y = 0, i = 0; y < box.height; y++) {
      let source = (box.y + y) * this.width + box.x;
      for (let x = 0; x < box.width; x++, i++, source++) {
        const p = i * 4;
        if (!alpha[i]) {
          data[p + 3] = 0;
          continue;
        }
        const light = this.light[source];
        // The array keeps every value between 0 and 255 by itself.
        data[p] = data[p] * factor[light] + shine[light];
        data[p + 1] = data[p + 1] * factor[light] + shine[light];
        data[p + 2] = data[p + 2] * factor[light] + shine[light];
        data[p + 3] = alpha[i] * paint.opacity;
      }
    }
    ctx.putImageData(image, 0, 0);
    this.painted.set(steps, { paint, picture, canvas });
    return canvas;
  }
}

const THUMBNAIL_LIMIT = 200_000;

/** The small preview that is saved with a design. The server takes up to 200,000 characters. */
export function makeThumbnail(source: HTMLCanvasElement): string {
  const { width, height } = fitInside(source.width, source.height, 560);
  const small = createCanvas(width, height);
  const ctx = context(small);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, width, height);
  let quality = 0.8;
  let url = small.toDataURL('image/jpeg', quality);
  while (url.length > THUMBNAIL_LIMIT && quality > 0.2) {
    quality -= 0.15;
    url = small.toDataURL('image/jpeg', quality);
  }
  return url;
}
