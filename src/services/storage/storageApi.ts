import { supabase } from '@/lib/supabase';
import { ServiceError } from '../errors';
import { compressImage, type CompressOptions } from './imageCompression';

/**
 * Storage helpers wrapping the `products` bucket. RLS gates writes to
 * admins (see migration 20260519000004_storage.sql).
 */

export const PRODUCTS_BUCKET = 'products';

export interface UploadResult {
  /** Object path inside the bucket. Store this in products.image_url is OK
   *  too, but we prefer the absolute publicUrl for portability. */
  path: string;
  /** CDN-served public URL. */
  publicUrl: string;
  /** Final mime type after compression (image/webp or image/jpeg). */
  mimeType: string;
}

export interface UploadProductImageOptions {
  /** Optional path prefix inside the bucket, e.g. product slug. */
  prefix?: string;
  /** Skip client-side compression. Defaults to false (we compress). */
  raw?: boolean;
  /** Compression options forwarded to the compressor. */
  compression?: CompressOptions;
}

export async function uploadProductImage(
  file: File,
  options: UploadProductImageOptions = {},
): Promise<UploadResult> {
  const { prefix = 'uploads', raw = false, compression } = options;

  let body: Blob = file;
  let mimeType: string = file.type || 'application/octet-stream';
  let extension = extensionFromName(file.name) ?? 'jpg';

  if (!raw && file.type.startsWith('image/')) {
    const compressed = await compressImage(file, compression);
    body = compressed.blob;
    mimeType = compressed.mimeType;
    extension = compressed.extension;
  }

  const path = `${sanitize(prefix)}/${cryptoRandom()}.${extension}`;

  const { error } = await supabase.storage
    .from(PRODUCTS_BUCKET)
    .upload(path, body, {
      cacheControl: '31536000, immutable',
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new ServiceError(error.message, 'storage-upload', error);
  }

  const { data: pub } = supabase.storage
    .from(PRODUCTS_BUCKET)
    .getPublicUrl(path);

  return {
    path,
    publicUrl: pub.publicUrl,
    mimeType,
  };
}

/** Removes an object given either its path-in-bucket or its public URL. */
export async function deleteProductImage(pathOrUrl: string): Promise<void> {
  const path = toBucketPath(pathOrUrl);
  if (!path) return; // foreign URL — nothing to delete in our bucket.
  const { error } = await supabase.storage
    .from(PRODUCTS_BUCKET)
    .remove([path]);
  if (error) {
    throw new ServiceError(error.message, 'storage-delete', error);
  }
}

// ---------------------------------------------------------------------------

function extensionFromName(name: string): string | null {
  const match = name.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : null;
}

function sanitize(segment: string): string {
  return segment
    .toLowerCase()
    .replace(/[^a-z0-9-_/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[-/]+|[-/]+$/g, '') || 'uploads';
}

function cryptoRandom(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function toBucketPath(input: string): string | null {
  if (!input) return null;
  // If it's a public URL, extract the object path after /products/.
  const marker = `/object/public/${PRODUCTS_BUCKET}/`;
  const idx = input.indexOf(marker);
  if (idx >= 0) {
    return input.slice(idx + marker.length);
  }
  // If it's an external URL (legacy http(s) → nothing to do).
  if (/^https?:\/\//i.test(input)) return null;
  return input;
}
