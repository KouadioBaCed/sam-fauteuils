import { useCallback, useEffect, useState } from 'react';
import type { Product } from '@/types';
import { listProducts, type ListProductsOptions } from './productsApi';

interface UseProductsResult {
  products: Product[];
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

/**
 * Reactive list of products. Pass server-side filters via `options`;
 * memoize the object on the caller side to avoid refetch loops.
 */
export function useProducts(options: ListProductsOptions = {}): UseProductsResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const optionsKey = JSON.stringify(options);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listProducts(JSON.parse(optionsKey));
      setProducts(data);
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      setLoading(false);
    }
  }, [optionsKey]);

  useEffect(() => {
    void load();
  }, [load]);

  return { products, loading, error, refresh: load };
}
