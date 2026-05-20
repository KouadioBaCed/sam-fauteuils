import { z } from 'zod';

/**
 * Form schema for the admin Product editor.
 *
 * - image_url is set programmatically after the upload completes; the field
 *   is validated as a URL string but never typed by the admin directly.
 * - category_id is a UUID coming from the category select.
 */
export const productSchema = z.object({
  title: z.string().trim().min(2, 'Titre requis').max(140),
  description: z.string().trim().max(800).default(''),
  category_id: z.string().uuid('Catégorie requise'),
  price: z.coerce.number().min(0, 'Prix invalide').max(100_000_000),
  stock: z.coerce.number().int().min(0, 'Stock invalide').max(100_000),
  is_available: z.boolean(),
  image_url: z.string().url("Image obligatoire"),
});

export type ProductFormValues = z.infer<typeof productSchema>;
