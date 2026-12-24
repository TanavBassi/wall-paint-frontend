const MAX_SIDE = 2000;
const QUALITY = 0.86;

export const isSupportedImage = (file: File) =>
  file.type === 'image/jpeg' || file.type === 'image/png';

/** New width and height so the longest side fits, keeping the proportions. */
export function fitInside(width: number, height: number, maxSide: number) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function context(canvas: HTMLCanvasElement, willReadFrequently = false) {
  const ctx = canvas.getContext('2d', { willReadFrequently });
  if (!ctx) throw new Error('This browser cannot draw on a canvas.');
  return ctx;
}

export const canvasToBlob = (
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('Could not make the picture.')),
      type,
      quality,
    ),
  );

/**
 * Makes a phone photo small before it is uploaded, so it is quick to send and to load.
 * It also turns the photo the right way up and removes hidden details such as the location.
 */
export async function shrinkPhoto(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This file could not be opened. Is it a JPG or PNG photo?');
  }
  const { width, height } = fitInside(bitmap.width, bitmap.height, MAX_SIDE);
  const canvas = createCanvas(width, height);
  const ctx = context(canvas);
  // A see-through PNG would turn black in a JPG.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvasToBlob(canvas, 'image/jpeg', QUALITY);
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
