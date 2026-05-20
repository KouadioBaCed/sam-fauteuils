import { MessageCircle, Phone, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button } from '@/components/ui';
import { FadeIn } from '@/components/animations';
import { APP_CONFIG } from '@/constants/config';
import { ROUTES } from '@/constants/routes';

const VALUES = [
  {
    icon: Sparkles,
    title: 'Sélection rigoureuse',
    text: 'Chaque modèle est choisi pour son design, son confort et sa robustesse.',
  },
  {
    icon: ShieldCheck,
    title: 'Confiance & proximité',
    text: 'Une équipe à votre écoute, joignable directement sur WhatsApp.',
  },
  {
    icon: MessageCircle,
    title: 'Achat sans friction',
    text: 'Pas de compte requis, commande en moins d’une minute.',
  },
];

export function AboutPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <FadeIn className="max-w-2xl">
        <Badge tone="brand">À propos</Badge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          L’élégance qui s’invite chez vous
        </h1>
        <p className="mt-3 text-ink-muted">
          {APP_CONFIG.brand.name} est une maison ivoirienne dédiée à l’ameublement
          d’intérieur. Nous sélectionnons des fauteuils alliant esthétique, confort et
          durabilité, pour que chaque client se sente vraiment chez lui.
        </p>
      </FadeIn>

      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        {VALUES.map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <Icon size={18} />
            </span>
            <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
            <p className="mt-1 text-sm text-ink-muted">{text}</p>
          </div>
        ))}
      </section>

      <section className="mt-12 grid gap-6 rounded-3xl bg-brand-700 p-8 text-white sm:grid-cols-2 sm:p-12">
        <div>
          <h3 className="text-2xl font-bold">Une question ? Un conseil ?</h3>
          <p className="mt-2 max-w-sm text-white/80">
            Nous répondons rapidement sur WhatsApp, tous les jours.
          </p>
        </div>
        <div className="flex flex-col items-stretch gap-3 sm:items-end sm:justify-center">
          <a
            href={`https://wa.me/${APP_CONFIG.contact.whatsappNumber}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-accent-600 active:scale-[0.98]"
          >
            <MessageCircle size={18} /> Écrire sur WhatsApp
          </a>
          <a
            href={`tel:${APP_CONFIG.contact.whatsappNumber}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/15"
          >
            <Phone size={16} /> {APP_CONFIG.contact.phone}
          </a>
        </div>
      </section>

      <div className="mt-10 flex justify-center">
        <Link to={ROUTES.products}>
          <Button variant="outline">Voir le catalogue</Button>
        </Link>
      </div>
    </div>
  );
}
