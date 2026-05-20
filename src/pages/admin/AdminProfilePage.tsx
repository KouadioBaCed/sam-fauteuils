import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, Trash2, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Input,
} from '@/components/ui';
import { ConfirmDialog } from '@/features/admin/components/ConfirmDialog';
import { ROUTES } from '@/constants/routes';
import {
  changeOwnPassword,
  deleteOwnAccount,
  updateOwnProfile,
  useAuthStore,
} from '@/services/auth';
import { ServiceError } from '@/services/errors';

const profileSchema = z.object({
  full_name: z.string().trim().max(80).optional(),
});
type ProfileValues = z.infer<typeof profileSchema>;

// Permissive front-side schema: just require non-empty + match. The real
// password policy is enforced by Supabase Auth (configurable in the
// dashboard → Authentication → Policies).
const passwordSchema = z
  .object({
    password: z.string().min(1, 'Champ requis'),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirm'],
  });
type PasswordValues = z.infer<typeof passwordSchema>;

export function AdminProfilePage() {
  const navigate = useNavigate();
  const profile = useAuthStore((s) => s.profile);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);
  const clearAuth = useAuthStore((s) => s.clear);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const {
    register: regProfile,
    handleSubmit: submitProfile,
    reset: resetProfile,
    formState: { errors: profileErrors, isSubmitting: savingProfile, isDirty: profileDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: profile?.full_name ?? '' },
  });

  // Sync the form when the profile is rehydrated after first paint.
  useEffect(() => {
    if (profile) {
      resetProfile({ full_name: profile.full_name ?? '' });
    }
  }, [profile, resetProfile]);

  const {
    register: regPwd,
    handleSubmit: submitPwd,
    reset: resetPwd,
    setError: setPwdError,
    formState: { errors: pwdErrors, isSubmitting: savingPwd },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: '', confirm: '' },
  });

  const onSubmitProfile = submitProfile(async (values) => {
    try {
      await updateOwnProfile({ full_name: values.full_name ?? null });
      await refreshProfile();
      toast.success('Profil mis à jour');
      resetProfile({ full_name: values.full_name ?? '' });
    } catch (e) {
      const msg = e instanceof ServiceError ? e.message : 'Erreur inattendue';
      toast.error(msg);
    }
  });

  const onSubmitPwd = submitPwd(async (values) => {
    try {
      await changeOwnPassword(values.password);
      toast.success('Mot de passe mis à jour');
      resetPwd({ password: '', confirm: '' });
    } catch (e) {
      const msg = e instanceof ServiceError ? e.message : 'Erreur inattendue';
      // Inline on the password field so the user sees exactly what's wrong
      // without having to look for a toast.
      setPwdError('password', { message: msg });
      toast.error(msg);
    }
  });

  const handleSelfDelete = async () => {
    setDeleting(true);
    try {
      await deleteOwnAccount();
      clearAuth();
      toast.success('Compte supprimé');
      navigate(ROUTES.admin.login, { replace: true });
    } catch (e) {
      const msg = e instanceof ServiceError ? e.message : 'Échec de la suppression';
      toast.error(msg);
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <header>
        <Badge tone="brand">Mon compte</Badge>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Profil
        </h1>
        <p className="text-sm text-ink-muted">
          Mets à jour tes informations, change ton mot de passe ou supprime ton compte.
        </p>
      </header>

      {/* Identité */}
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-ink">Informations</h2>
          <p className="text-xs text-ink-muted">
            L'email ne peut pas être modifié depuis cette page.
          </p>
        </CardHeader>
        <form onSubmit={onSubmitProfile}>
          <CardBody className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={profile?.email ?? ''}
              readOnly
              leftIcon={<Mail size={16} />}
              className="bg-slate-50 text-ink-muted"
            />
            <Input
              label="Nom complet"
              placeholder="ex : Aminata Koné"
              leftIcon={<User size={16} />}
              autoComplete="name"
              error={profileErrors.full_name?.message}
              {...regProfile('full_name')}
            />
            <p className="text-xs text-ink-subtle">
              Rôle : <span className="font-semibold text-ink">
                {profile?.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
              </span>
            </p>
          </CardBody>
          <CardFooter>
            <Button type="submit" loading={savingProfile} disabled={!profileDirty}>
              Enregistrer
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Mot de passe */}
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-ink">Mot de passe</h2>
          <p className="text-xs text-ink-muted">
            Choisis un nouveau mot de passe, différent de l'actuel.
          </p>
        </CardHeader>
        <form onSubmit={onSubmitPwd}>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nouveau mot de passe"
              type="password"
              autoComplete="new-password"
              leftIcon={<Lock size={16} />}
              hint="Min. 6 caractères. Doit être différent de l'actuel."
              error={pwdErrors.password?.message}
              {...regPwd('password')}
            />
            <Input
              label="Confirmation"
              type="password"
              autoComplete="new-password"
              leftIcon={<Lock size={16} />}
              error={pwdErrors.confirm?.message}
              {...regPwd('confirm')}
            />
          </CardBody>
          <CardFooter>
            <Button type="submit" loading={savingPwd}>
              Changer le mot de passe
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Zone dangereuse */}
      <Card className="border-red-200">
        <CardHeader>
          <h2 className="text-base font-semibold text-red-700">Zone dangereuse</h2>
          <p className="text-xs text-ink-muted">
            La suppression révoque immédiatement ton accès au back-office. Tu seras déconnecté.
          </p>
        </CardHeader>
        <CardFooter className="justify-start">
          <Button
            variant="danger"
            leftIcon={<Trash2 size={16} />}
            onClick={() => setConfirmDelete(true)}
          >
            Supprimer mon compte
          </Button>
        </CardFooter>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer ton compte ?"
        description="Tu perdras immédiatement l'accès au back-office. Cette action est irréversible."
        destructive
        confirmLabel="Supprimer définitivement"
        loading={deleting}
        onClose={() => !deleting && setConfirmDelete(false)}
        onConfirm={handleSelfDelete}
      />
    </div>
  );
}
