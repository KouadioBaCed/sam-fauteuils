import {
  ChevronLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  UserCircle2,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  ScrollRestoration,
  useNavigate,
} from 'react-router-dom';
import { toast } from 'sonner';
import { Logo } from '@/components/shared';
import { IconButton } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { selectIsAdmin, signOut, useAuthStore } from '@/services/auth';
import { cn } from '@/utils/cn';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end: boolean;
  adminOnly?: boolean;
}

const NAV: NavItem[] = [
  { to: ROUTES.admin.dashboard, label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: ROUTES.admin.products, label: 'Produits', icon: Package, end: false },
  { to: ROUTES.admin.users, label: 'Utilisateurs', icon: Users, end: false, adminOnly: true },
  { to: ROUTES.admin.profile, label: 'Mon profil', icon: UserCircle2, end: false },
];

export function AdminLayout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const clearAuth = useAuthStore((s) => s.clear);
  const isAdmin = useAuthStore(selectIsAdmin);
  const profile = useAuthStore((s) => s.profile);
  const visibleNav = NAV.filter((item) => !item.adminOnly || isAdmin);

  const handleLogout = async () => {
    try {
      await signOut();
      clearAuth();
      navigate(ROUTES.admin.login, { replace: true });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Échec de la déconnexion');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="lg:flex">
        {/* Sidebar */}
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 w-72 flex-col border-r border-slate-200 bg-white p-5 transition-transform duration-300 lg:static lg:flex lg:translate-x-0',
            open ? 'flex translate-x-0' : 'hidden -translate-x-full lg:flex',
          )}
        >
          <div className="flex items-center justify-between">
            <Logo />
            <IconButton
              label="Fermer"
              size="sm"
              variant="ghost"
              className="lg:hidden"
              onClick={() => setOpen(false)}
            >
              <ChevronLeft size={18} />
            </IconButton>
          </div>

          <nav className="mt-8 flex-1 space-y-1">
            {visibleNav.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-muted hover:bg-slate-100 hover:text-ink',
                  )
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>

          {profile && (
            <Link
              to={ROUTES.admin.profile}
              onClick={() => setOpen(false)}
              className="mb-4 mt-4 block rounded-2xl border border-slate-100 bg-slate-50/60 p-3 transition-colors hover:bg-slate-100"
            >
              <p className="truncate text-xs font-medium text-ink">
                {profile.full_name || profile.email}
              </p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wider text-ink-subtle">
                {isAdmin ? 'Administrateur' : 'Utilisateur'} · Gérer mon compte
              </p>
            </Link>
          )}

          <div className="space-y-1.5">
            <Link
              to={ROUTES.home}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-ink-subtle hover:text-ink"
            >
              ← Voir la boutique
            </Link>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut size={18} />
              Se déconnecter
            </button>
          </div>
        </aside>

        {/* Mobile overlay */}
        {open && (
          <div
            className="fixed inset-0 z-30 bg-ink/40 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        {/* Content */}
        <div className="flex w-full flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur lg:hidden">
            <IconButton label="Menu" variant="ghost" onClick={() => setOpen(true)}>
              <Menu size={18} />
            </IconButton>
            <Logo variant="compact" />
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
            <Outlet />
          </main>
        </div>
      </div>
      <ScrollRestoration />
    </div>
  );
}
