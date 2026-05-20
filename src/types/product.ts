import type { Database } from './database';

export type ProductRow = Database['public']['Tables']['products']['Row'];
export type ProductInsert = Database['public']['Tables']['products']['Insert'];
export type ProductUpdate = Database['public']['Tables']['products']['Update'];

/**
 * Product as consumed by the UI. The category sub-object comes from a Supabase
 * relational select; it's denormalized here so components don't have to chase
 * a second query for category name/slug.
 */
export interface Product extends ProductRow {
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export interface ProductFilters {
  categoryId?: string;
  categorySlug?: string;
  search?: string;
  availableOnly?: boolean;
}
