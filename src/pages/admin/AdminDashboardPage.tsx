import { ArrowUpRight, Package, ShoppingBag, Users } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Card, Skeleton } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useProducts } from '@/features/products';
import { formatPrice } from '@/utils/format';

export function AdminDashboardPage() {
  const { products, loading } = useProducts();

  const stats = useMemo(() => {
    const available = products.filter((p) => p.is_available && p.stock > 0).length;
    const outOfStock = products.length - available;
    const inventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
    return { total: products.length, available, outOfStock, inventoryValue };
  }, [products]);

  const recent = products.slice(0, 5);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge tone="brand">Admin</Badge>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Tableau de bord
          </h1>
          <p className="text-sm text-ink-muted">
            Aperçu rapide de votre catalogue et de votre activité.
          </p>
        </div>
        <Link
          to={ROUTES.admin.products}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
        >
          Gérer les produits <ArrowUpRight size={14} />
        </Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Produits"
          icon={<Package size={18} />}
          value={loading ? null : String(stats.total)}
          hint={loading ? '' : `${stats.available} disponibles`}
        />
        <StatCard
          label="Ruptures"
          icon={<ShoppingBag size={18} />}
          value={loading ? null : String(stats.outOfStock)}
          hint="à recompléter"
          tone={stats.outOfStock > 0 ? 'warning' : 'default'}
        />
        <StatCard
          label="Valeur stock"
          icon={<Package size={18} />}
          value={loading ? null : formatPrice(stats.inventoryValue)}
          hint="estimation"
        />
        <StatCard
          label="Utilisateurs"
          icon={<Users size={18} />}
          value="—"
          hint="Voir l'onglet Utilisateurs"
        />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Derniers produits</h2>
          <Link
            to={ROUTES.admin.products}
            className="text-xs font-medium text-brand-700 hover:underline"
          >
            Tout voir
          </Link>
        </div>
        <Card>
          <ul className="divide-y divide-slate-100">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <li key={i} className="flex items-center gap-4 px-5 py-4">
                    <Skeleton className="h-12 w-12" rounded="lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3.5 w-2/5" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                    <Skeleton className="h-4 w-20" />
                  </li>
                ))
              : recent.map((p) => (
                  <li key={p.id} className="flex items-center gap-4 px-5 py-4">
                    <img
                      src={p.image_url}
                      alt=""
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{p.title}</p>
                      <p className="text-xs text-ink-subtle">
                        {p.category?.name ?? '—'} · Stock {p.stock}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-brand-700">
                      {formatPrice(p.price)}
                    </span>
                  </li>
                ))}
          </ul>
        </Card>
      </section>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | null;
  hint?: string;
  icon: React.ReactNode;
  tone?: 'default' | 'warning';
}

function StatCard({ label, value, hint, icon, tone = 'default' }: StatCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span
          className={
            tone === 'warning'
              ? 'grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-700'
              : 'grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-700'
          }
        >
          {icon}
        </span>
        <p className="text-[11px] uppercase tracking-wider text-ink-subtle">{label}</p>
      </div>
      <div className="mt-3">
        {value === null ? (
          <Skeleton className="h-7 w-2/3" />
        ) : (
          <p className="text-2xl font-bold tracking-tight text-ink">{value}</p>
        )}
        {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
      </div>
    </Card>
  );
}
