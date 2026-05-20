import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import { ROUTES } from '@/constants/routes';

export function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-600">
        Erreur 404
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
        Page introuvable
      </h1>
      <p className="mt-3 max-w-md text-ink-muted">
        La page que vous cherchez a peut-être été déplacée ou n’existe plus.
      </p>
      <Link to={ROUTES.home} className="mt-6">
        <Button size="lg">Retour à l’accueil</Button>
      </Link>
    </div>
  );
}
