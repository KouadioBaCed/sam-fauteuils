/**
 * Browser-side image compression.
 *
 * Why: reduce bandwidth + storage costs and speed up uploads on mobile.
 * Strategy: load the original into an offscreen canvas, downscale if larger
 * than a target max dimension, then re-encode as WebP when the browser
 * supports it (essentially everywhere in 2024+). Falls back to JPEG.
 *
 * Limitations: we don't attempt to preserve EXIF orientation manually —
 * modern Canvas implementations already honour the orientation hint.
 */

export interface CompressOptions {
  /** Largest edge in pixels. Default 1600 — high quality for product images. */
  maxDimension?: number;
  /** Output quality, 0..1. Default 0.82. */
  quality?: number;
  /** Force a specific mime. Defaults to 'image/webp' if supported. */
  mimeType?: 'image/webp' | 'image/jpeg';
}

interface CompressedImage {
  blob: Blob;
  mimeType: string;
  extension: 'webp' | 'jpg';
  width: number;
  height: number;
}

const SUPPORTS_WEBP = (() => {
  try {
    const canvas = document.createElement('canvas');
    return canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    return false;
  }
})();

export async function compressImage(
  file: File,
  options: CompressOptions = {},
): Promise<CompressedImage> {
  const {
    maxDimension = 1600,
    quality = 0.82,
    mimeType = SUPPORTS_WEBP ? 'image/webp' : 'image/jpeg',
  } = options;

  const bitmap = await loadBitmap(file);
  const { width, height } = fitWithin(bitmap.width, bitmap.height, maxDimension);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, mimeType, quality),
  );
  if (!blob) throw new Error('Image encoding failed');

  return {
    blob,
    mimeType,
    extension: mimeType === 'image/webp' ? 'webp' : 'jpg',
    width,
    height,
  };
}

async function loadBitmap(file: File): Promise<ImageBitmap> {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(file, { imageOrientation: 'from-image' });
  }
  // Fallback path for older browsers — read via <img> + canvas draw.
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Image load failed'));
      i.src = url;
    });
    // Synthesize an ImageBitmap-like minimal shim.
    return img as unknown as ImageBitmap;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function fitWithin(width: number, height: number, max: number) {
  if (width <= max && height <= max) return { width, height };
  const ratio = width / height;
  return ratio >= 1
    ? { width: max, height: Math.round(max / ratio) }
    : { width: Math.round(max * ratio), height: max };
}
