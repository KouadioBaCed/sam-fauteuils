import { supabase } from '@/lib/supabase';
import type { Product, ProductFilters, ProductInsert, ProductUpdate } from '@/types';
import { ServiceError } from '../errors';

/**
 * Products data access. All reads use a relational select to inline the
 * category so the UI never has to join on the client.
 */

const SELECT_WITH_CATEGORY =
  '*, category:categories!products_category_id_fkey(id, name, slug)';

export interface ListProductsOptions extends ProductFilters {
  /** Inclusive limit. Omit for unlimited (use only on admin lists). */
  limit?: number;
  /** Pagination offset, 0-based. */
  offset?: number;
  /** Field to order by. Defaults to created_at DESC. */
  orderBy?: 'created_at' | 'price' | 'title';
  /** Ascending vs descending. */
  ascending?: boolean;
}

function throwIfPg(error: { message: string; code?: string } | null) {
  if (error) {
    throw new ServiceError(error.message, error.code ?? 'pg', error);
  }
}

export async function listProducts(
  options: ListProductsOptions = {},
): Promise<Product[]> {
  const {
    categoryId,
    categorySlug,
    search,
    availableOnly = false,
    limit,
    offset,
    orderBy = 'created_at',
    ascending = false,
  } = options;

  let query = supabase
    .from('products')
    .select(SELECT_WITH_CATEGORY)
    .order(orderBy, { ascending });

  if (availableOnly) {
    query = query.eq('is_available', true).gt('stock', 0);
  }
  if (categoryId) {
    query = query.eq('category_id', categoryId);
  } else if (categorySlug) {
    // Filter by joined category slug using PostgREST embedded resource syntax.
    query = query.eq('categories.slug', categorySlug);
  }
  if (search && search.trim().length > 0) {
    const term = search.trim().replace(/[%_]/g, ' ');
    query = query.or(
      `title.ilike.%${term}%,description.ilike.%${term}%`,
    );
  }
  if (typeof limit === 'number') {
    const start = offset ?? 0;
    query = query.range(start, start + limit - 1);
  }

  const { data, error } = await query;
  throwIfPg(error);
  return (data ?? []) as unknown as Product[];
}

export async function getProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select(SELECT_WITH_CATEGORY)
    .eq('id', id)
    .maybeSingle();
  throwIfPg(error);
  return (data as unknown as Product) ?? null;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select(SELECT_WITH_CATEGORY)
    .eq('slug', slug)
    .maybeSingle();
  throwIfPg(error);
  return (data as unknown as Product) ?? null;
}

export async function createProduct(input: ProductInsert): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert(input)
    .select(SELECT_WITH_CATEGORY)
    .single();
  throwIfPg(error);
  return data as unknown as Product;
}

export async function updateProduct(
  id: string,
  patch: ProductUpdate,
): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update(patch)
    .eq('id', id)
    .select(SELECT_WITH_CATEGORY)
    .single();
  throwIfPg(error);
  return data as unknown as Product;
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', id);
  throwIfPg(error);
}
