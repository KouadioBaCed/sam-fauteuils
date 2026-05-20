import { supabase } from '@/lib/supabase';
import type { Category, CategoryInsert, CategoryUpdate } from '@/types';
import { ServiceError } from '../errors';

export async function listCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true });
  if (error) throw new ServiceError(error.message, error.code ?? 'pg', error);
  return (data ?? []) as Category[];
}

export async function createCategory(input: CategoryInsert): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert(input)
    .select('*')
    .single();
  if (error) throw new ServiceError(error.message, error.code ?? 'pg', error);
  return data as Category;
}

export async function updateCategory(
  id: string,
  patch: CategoryUpdate,
): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new ServiceError(error.message, error.code ?? 'pg', error);
  return data as Category;
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new ServiceError(error.message, error.code ?? 'pg', error);
}
