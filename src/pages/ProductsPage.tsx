import { PackageSearch } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Badge, EmptyState } from '@/components/ui';
import { FadeIn } from '@/components/animations';
import { SearchBar } from '@/components/shared';
import { CategoryPills } from '@/features/categories';
import {
  ProductGrid,
  ProductGridSkeleton,
  useProducts,
} from '@/features/products';
import { useCategories } from '@/services/categories';

const ALL = 'all';

export function ProductsPage() {
  const { products, loading } = useProducts();
  const { categories } = useCategories();
  const [search, setSearch] = useState('');
  const [categorySlug, setCategorySlug] = useState<string>(ALL);
  const deferredSearch = useDeferredValue(search);

  const filtered = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (categorySlug !== ALL && p.category?.slug !== categorySlug) return false;
      if (q && !`${p.title} ${p.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, categorySlug, deferredSearch]);

  return (
    <div className="container-page py-12 sm:py-16">
      <FadeIn className="mb-8 flex flex-col gap-3">
        <Badge tone="brand" className="w-fit">Catalogue</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Nos fauteuils
        </h1>
        <p className="max-w-xl text-ink-muted">
          Trouvez la pièce idéale : filtrez par catégorie ou recherchez par mot-clé.
        </p>
      </FadeIn>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar value={search} onChange={setSearch} className="sm:max-w-md" />
        <p className="text-sm text-ink-subtle">
          {loading ? '—' : `${filtered.length} produit${filtered.length > 1 ? 's' : ''}`}
        </p>
      </div>

      <div className="mb-8">
        <CategoryPills
          categories={categories}
          selected={categorySlug}
          onSelect={setCategorySlug}
        />
      </div>

      {loading ? (
        <ProductGridSkeleton count={9} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<PackageSearch size={26} />}
          title="Aucun résultat"
          description="Essayez une autre recherche ou changez la catégorie."
        />
      ) : (
        <ProductGrid products={filtered} />
      )}
    </div>
  );
}
