import { Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  IconButton,
  Input,
  Select,
  Skeleton,
} from '@/components/ui';
import { ConfirmDialog } from '@/features/admin/components/ConfirmDialog';
import { UserFormModal } from '@/features/admin/components/UserFormModal';
import { useAuthStore } from '@/services/auth';
import { ServiceError } from '@/services/errors';
import { deleteUserProfile, listUsers, setUserRole } from '@/services/users';
import type { AppRole, AppUser } from '@/types';
import { formatDate, initialsFrom } from '@/utils/format';

export function AdminUsersPage() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [toDelete, setToDelete] = useState<AppUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);
  const currentUserId = useAuthStore((s) => s.profile?.id);

  const load = async () => {
    setLoading(true);
    try {
      setUsers(await listUsers());
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Erreur chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      `${u.full_name ?? ''} ${u.email}`.toLowerCase().includes(q),
    );
  }, [users, search]);

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteUserProfile(toDelete.id);
      toast.success('Utilisateur supprimé');
      setToDelete(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Échec de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  const handleRoleChange = async (user: AppUser, nextRole: AppRole) => {
    if (user.role === nextRole) return;
    setUpdatingRoleId(user.id);
    try {
      await setUserRole(user.id, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u)),
      );
      toast.success(`Rôle mis à jour : ${nextRole === 'admin' ? 'Admin' : 'Utilisateur'}`);
    } catch (e) {
      const msg = e instanceof ServiceError ? e.message : 'Échec du changement de rôle';
      toast.error(msg);
    } finally {
      setUpdatingRoleId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge tone="brand">Utilisateurs</Badge>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Comptes du back-office
          </h1>
          <p className="text-sm text-ink-muted">
            Crée des comptes pour ton équipe et choisis leur rôle. Les
            administrateurs ont accès à tout, les utilisateurs peuvent gérer
            les produits uniquement.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} leftIcon={<Plus size={16} />}>
          Nouvel utilisateur
        </Button>
      </header>

      <div className="flex items-center justify-between gap-3">
        <div className="sm:w-80">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou email…"
            leftIcon={<Search size={16} />}
          />
        </div>
        <p className="text-xs text-ink-subtle">
          {loading ? '—' : `${filtered.length} utilisateur${filtered.length > 1 ? 's' : ''}`}
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-ink-subtle">
              <tr>
                <th className="px-5 py-3 font-medium">Utilisateur</th>
                <th className="px-5 py-3 font-medium">Rôle</th>
                <th className="px-5 py-3 font-medium">Créé le</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-0">
                    <EmptyState
                      title="Aucun utilisateur"
                      description="Crée le premier compte pour ton équipe."
                      action={
                        <Button
                          onClick={() => setCreateOpen(true)}
                          leftIcon={<Plus size={16} />}
                        >
                          Nouvel utilisateur
                        </Button>
                      }
                    />
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const isSelf = u.id === currentUserId;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
                            {initialsFrom(u.full_name || u.email)}
                          </span>
                          <div>
                            <p className="font-medium text-ink">
                              {u.full_name || '—'}
                              {isSelf && (
                                <span className="ml-2 text-[11px] font-normal text-ink-subtle">
                                  (vous)
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-ink-subtle">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <Select
                          value={u.role}
                          disabled={updatingRoleId === u.id}
                          onChange={(e) =>
                            handleRoleChange(u, e.target.value as AppRole)
                          }
                          className="h-9 w-40 text-xs"
                        >
                          <option value="user">Utilisateur</option>
                          <option value="admin">Administrateur</option>
                        </Select>
                      </td>
                      <td className="px-5 py-3 text-ink-muted">
                        {formatDate(u.created_at)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end">
                          <IconButton
                            label="Supprimer"
                            size="sm"
                            variant="ghost"
                            disabled={isSelf}
                            onClick={() => setToDelete(u)}
                            className="text-red-500 hover:bg-red-50 disabled:text-slate-300"
                          >
                            <Trash2 size={15} />
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <UserFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={load}
      />

      <ConfirmDialog
        open={!!toDelete}
        title="Supprimer cet utilisateur ?"
        description={
          toDelete
            ? `« ${toDelete.full_name ?? toDelete.email} » sera retiré. Cette action est irréversible.`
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
          <Skeleton className="h-10 w-10" rounded="full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        </div>
      </td>
      <td className="px-5 py-3"><Skeleton className="h-9 w-40" rounded="xl" /></td>
      <td className="px-5 py-3"><Skeleton className="h-3.5 w-20" /></td>
      <td className="px-5 py-3"><Skeleton className="ml-auto h-7 w-7" rounded="full" /></td>
    </tr>
  );
}
