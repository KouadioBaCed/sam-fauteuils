import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { Logo } from '@/components/shared';
import { Button, Input } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { ServiceError } from '@/services/errors';
import {
  selectIsStaff,
  signInWithPassword,
  signOut,
  useAuthStore,
} from '@/services/auth';

const schema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, 'Au moins 6 caractères'),
});

type FormValues = z.infer<typeof schema>;

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isStaff = useAuthStore(selectIsStaff);
  const initialized = useAuthStore((s) => s.initialized);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);

  // Reflect the URL "from" if we got redirected here by RequireAdmin.
  const fromPath =
    (location.state as { from?: string } | null)?.from ?? ROUTES.admin.dashboard;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  // If a known staff member lands on this page (e.g. refresh), bounce straight in.
  useEffect(() => {
    if (initialized && isStaff) {
      navigate(fromPath, { replace: true });
    }
  }, [initialized, isStaff, fromPath, navigate]);

  if (initialized && isStaff) {
    return <Navigate to={fromPath} replace />;
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await signInWithPassword(values);
      await refreshProfile();
      // Re-read the store after refresh so we can branch on role.
      const becameStaff = selectIsStaff(useAuthStore.getState());
      if (!becameStaff) {
        // Authenticated but no backoffice profile — sign out to avoid a
        // confusing half-logged-in state.
        await signOut();
        toast.error("Ce compte n'a pas accès au back-office.");
        return;
      }
      toast.success('Bienvenue 👋');
      navigate(fromPath, { replace: true });
    } catch (e) {
      const msg = e instanceof ServiceError ? e.message : 'Erreur de connexion';
      setError('password', { message: msg });
    }
  });

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-slate-50 to-brand-50 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-elevated">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-700">
              <ShieldCheck size={20} />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-ink">Accès Admin</h1>
              <p className="text-sm text-ink-muted">Espace réservé à l'équipe.</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="vous@example.com"
              leftIcon={<Mail size={16} />}
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Mot de passe"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              leftIcon={<Lock size={16} />}
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
              Se connecter
            </Button>
          </form>

          <p className="mt-4 text-center text-xs text-ink-subtle">
            Authentification fournie par Supabase Auth.
          </p>
        </div>

        <div className="mt-4 text-center text-xs text-ink-subtle">
          <Link to={ROUTES.home} className="hover:text-ink">
            ← Retour à la boutique
          </Link>
        </div>
      </div>
    </div>
  );
}
