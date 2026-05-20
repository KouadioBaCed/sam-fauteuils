import { motion } from 'framer-motion';
import { ArrowRight, MessageCircle, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button } from '@/components/ui';
import { FadeIn, StaggerContainer, StaggerItem } from '@/components/animations';
import { APP_CONFIG } from '@/constants/config';
import { ROUTES } from '@/constants/routes';
import {
  ProductGrid,
  ProductGridSkeleton,
  useProducts,
} from '@/features/products';

const HIGHLIGHTS = [
  { icon: Truck, title: 'Livraison rapide', text: 'Sur Abidjan et alentours.' },
  { icon: ShieldCheck, title: 'Qualité sélectionnée', text: 'Pièces choisies avec soin.' },
  { icon: MessageCircle, title: 'Commande WhatsApp', text: 'Confirmez en 60 secondes.' },
];

const HOME_PRODUCTS_QUERY = { availableOnly: true, limit: 6 };

export function HomePage() {
  const { products, loading } = useProducts(HOME_PRODUCTS_QUERY);
  const featured = useMemo(() => products.slice(0, 6), [products]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-700 to-brand-800">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(60%_50%_at_50%_0%,#000_30%,transparent_80%)]"
        >
          <div className="absolute -top-32 left-1/2 h-[480px] w-[680px] -translate-x-1/2 rounded-full bg-accent-500/30 blur-3xl" />
          <div className="absolute right-[-20%] top-1/3 h-[320px] w-[420px] rounded-full bg-brand-500/40 blur-3xl" />
        </div>

        <div className="container-page relative grid gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:gap-8 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <Badge tone="accent" className="bg-white/10 text-accent-200 ring-white/15">
              <Sparkles size={12} /> Nouvelle collection
            </Badge>
            <h1 className="mt-5 text-balance text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Des fauteuils qui transforment{' '}
              <span className="bg-gradient-to-r from-accent-300 to-accent-500 bg-clip-text text-transparent">
                vos espaces.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-white/80 sm:text-lg">
              {APP_CONFIG.brand.tagline}. Découvrez une collection moderne pensée pour la
              maison et le bureau, avec une commande directe sur WhatsApp.
            </p>
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Button
                size="lg"
                onClick={() => {
                  const el = document.getElementById('featured');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                rightIcon={<ArrowRight size={18} />}
              >
                Découvrir la collection
              </Button>
              <Link to={ROUTES.products}>
                <Button variant="outline" size="lg" className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:border-white/40">
                  Voir tous les produits
                </Button>
              </Link>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-white/15 pt-6">
              {[
                { value: '500+', label: 'Clients satisfaits' },
                { value: '4.9/5', label: 'Note moyenne' },
                { value: '24h', label: 'Réponse WhatsApp' },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-2xl font-bold text-white">{stat.value}</dt>
                  <dd className="text-xs text-white/65">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-5"
          >
            <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-3xl shadow-elevated ring-1 ring-white/20">
              <img
                src="https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80"
                alt="Fauteuil moderne"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink/70 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 text-white">
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/70">Mise en avant</p>
                  <p className="text-lg font-semibold">Lounge Black Edition</p>
                </div>
                <Badge tone="accent" className="bg-accent-500/95 text-white ring-0 backdrop-blur">
                  Premium
                </Badge>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Highlights */}
      <section className="container-page relative z-10 -mt-8 sm:-mt-12">
        <StaggerContainer className="grid gap-3 sm:grid-cols-3">
          {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
            <StaggerItem
              key={title}
              className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-600">
                <Icon size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{title}</p>
                <p className="text-xs text-ink-muted">{text}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* Featured products */}
      <section id="featured" className="container-page pt-16 sm:pt-24">
        <FadeIn className="mb-10 flex items-end justify-between gap-4">
          <div>
            <Badge tone="brand">Sélection</Badge>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Nos fauteuils du moment
            </h2>
            <p className="mt-2 max-w-xl text-ink-muted">
              Une sélection rigoureuse de pièces confortables, élégantes et durables.
            </p>
          </div>
          <Link
            to={ROUTES.products}
            className="hidden shrink-0 items-center gap-1 rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100 sm:inline-flex"
          >
            Tout voir <ArrowRight size={14} />
          </Link>
        </FadeIn>

        {loading ? (
          <ProductGridSkeleton count={6} />
        ) : (
          <ProductGrid products={featured} />
        )}
      </section>

      {/* CTA banner */}
      <section className="container-page mt-20">
        <FadeIn className="relative overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-700 to-brand-600 p-8 sm:p-12 lg:p-14">
          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-2">
            <div>
              <h3 className="text-balance text-2xl font-bold leading-tight text-white sm:text-3xl">
                Un fauteuil en tête ? Commandez-le en 60 secondes sur WhatsApp.
              </h3>
              <p className="mt-3 max-w-md text-sm text-white/80">
                Aucun compte requis. Vous recevez la confirmation directement dans votre messagerie.
              </p>
            </div>
            <div className="flex flex-col items-stretch gap-3 sm:flex-row lg:justify-end">
              <a
                href={`https://wa.me/${APP_CONFIG.contact.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-accent-600 active:scale-[0.98]"
              >
                <MessageCircle size={18} /> Discuter sur WhatsApp
              </a>
              <Link
                to={ROUTES.products}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/15"
              >
                Parcourir le catalogue
              </Link>
            </div>
          </div>
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-accent-500/30 blur-3xl" />
        </FadeIn>
      </section>
    </div>
  );
}
