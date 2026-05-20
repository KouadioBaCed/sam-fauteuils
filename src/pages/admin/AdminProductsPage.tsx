import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  IconButton,
  Input,
  Skeleton,
} from '@/components/ui';
import { ConfirmDialog } from '@/features/admin/components/ConfirmDialog';
import { ProductFormModal } from '@/features/admin/components/ProductFormModal';
import { useProducts } from '@/features/products';
import { deleteProduct } from '@/services/products';
import { deleteProductImage } from '@/services/storage';
import type { Product } from '@/types';
import { formatPrice } from '@/utils/format';

export function AdminProductsPage() {
  const { products, loading, refresh } = useProducts();
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.title} ${p.category?.name ?? ''} ${p.description}`
        .toLowerCase()
        .includes(q),
    );
  }, [products, search]);

  const handleCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditing(product);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const imageUrl = toDelete.image_url;
      await deleteProduct(toDelete.id);
      // Best-effort image cleanup once the row is gone. Don't block the UI.
      if (imageUrl) {
        deleteProductImage(imageUrl).catch((e) =>
          console.warn('[storage] cleanup failed', e),
        );
      }
      toast.success('Produit supprimé');
      setToDelete(null);
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Échec de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge tone="brand">Catalogue</Badge>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Produits
          </h1>
          <p className="text-sm text-ink-muted">
            Ajoutez, modifiez ou retirez les fauteuils disponibles à la vente.
          </p>
        </div>
        <Button onClick={handleCreate} leftIcon={<Plus size={16} />}>
          Nouveau produit
        </Button>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="sm:w-80">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un produit, une catégorie…"
            leftIcon={<Search size={16} />}
          />
        </div>
        <p className="text-xs text-ink-subtle">
          {loading ? '—' : `${filtered.length} résultat${filtered.length > 1 ? 's' : ''}`}
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-ink-subtle">
              <tr>
                <th className="px-5 py-3 font-medium">Produit</th>
                <th className="px-5 py-3 font-medium">Catégorie</th>
                <th className="px-5 py-3 font-medium">Prix</th>
                <th className="px-5 py-3 font-medium">Stock</th>
                <th className="px-5 py-3 font-medium">Statut</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
                : filtered.length === 0
                  ? (
                    <tr>
                      <td colSpan={6} className="p-0">
                        <EmptyState
                          title="Aucun produit"
                          description="Créez votre premier produit pour qu'il apparaisse dans la boutique."
                          action={
                            <Button onClick={handleCreate} leftIcon={<Plus size={16} />}>
                              Nouveau produit
                            </Button>
                          }
                        />
                      </td>
                    </tr>
                  )
                  : filtered.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image_url}
                              alt=""
                              className="h-11 w-11 rounded-lg object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-ink">{p.title}</p>
                              <p className="line-clamp-1 text-xs text-ink-subtle">
                                {p.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-ink-muted">
                          {p.category?.name ?? '—'}
                        </td>
                        <td className="px-5 py-3 font-semibold text-brand-700">
                          {formatPrice(p.price)}
                        </td>
                        <td className="px-5 py-3 text-ink-muted">{p.stock}</td>
                        <td className="px-5 py-3">
                          {p.is_available && p.stock > 0 ? (
                            <Badge tone="accent">En ligne</Badge>
                          ) : (
                            <Badge tone="warning">Hors ligne</Badge>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            <IconButton
                              label="Modifier"
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEdit(p)}
                            >
                              <Pencil size={15} />
                            </IconButton>
                            <IconButton
                              label="Supprimer"
                              size="sm"
                              variant="ghost"
                              onClick={() => setToDelete(p)}
                              className="text-red-500 hover:bg-red-50"
                            >
                              <Trash2 size={15} />
                            </IconButton>
                          </div>
                        </td>
                      </tr>
                    ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ProductFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={refresh}
        product={editing}
      />

      <ConfirmDialog
        open={!!toDelete}
        title="Supprimer ce produit ?"
        description={
          toDelete
            ? `« ${toDelete.title} » sera retiré du catalogue. Cette action est irréversible.`
            : ''
        }
        destructive
        confirmLabel="Supprimer"
        loading={deleting}
        onClose={() => !deleting && setToDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr>
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-11 w-11" rounded="lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      </td>
      <td className="px-5 py-3"><Skeleton className="h-3.5 w-20" /></td>
      <td className="px-5 py-3"><Skeleton className="h-3.5 w-16" /></td>
      <td className="px-5 py-3"><Skeleton className="h-3.5 w-10" /></td>
      <td className="px-5 py-3"><Skeleton className="h-5 w-20" rounded="full" /></td>
      <td className="px-5 py-3"><Skeleton className="ml-auto h-7 w-16" rounded="lg" /></td>
    </tr>
  );
}
