import { Phone, MessageCircle } from 'lucide-react';
import { APP_CONFIG } from '@/constants/config';
import { Logo } from './Logo';
import { FacebookIcon, InstagramIcon } from './SocialIcons';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-brand-900/20 bg-brand-800 text-white">
      <div className="container-page py-12">
        <div className="grid gap-10 lg:grid-cols-4">
          <div className="lg:col-span-2 max-w-sm">
            <Logo variant="inverted" />
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              {APP_CONFIG.brand.tagline}. Une sélection rigoureuse de fauteuils
              pensés pour durer et embellir chaque pièce.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={`https://wa.me/${APP_CONFIG.contact.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-accent-500 px-4 text-sm font-semibold transition-colors hover:bg-accent-600"
              >
                <MessageCircle size={16} />
                Commander sur WhatsApp
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.18em] text-white/60">
              Contact
            </h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex items-center gap-2 text-white/85">
                <Phone size={14} className="text-accent-300" />
                <a href={`tel:${APP_CONFIG.contact.whatsappNumber}`} className="hover:underline">
                  {APP_CONFIG.contact.phone}
                </a>
              </li>
              <li className="text-white/60">Abidjan, Côte d'Ivoire</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.18em] text-white/60">Suivez-nous</h4>
            <div className="mt-4 flex items-center gap-2">
              <a
                href={APP_CONFIG.social.instagram}
                className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                aria-label="Instagram"
              >
                <InstagramIcon width={16} height={16} />
              </a>
              <a
                href={APP_CONFIG.social.facebook}
                target="_blank"
                rel="noreferrer noopener"
                className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                aria-label="Facebook"
              >
                <FacebookIcon width={16} height={16} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {APP_CONFIG.brand.name}. Tous droits réservés.</p>
          <p>Fabriqué avec soin · Livraison disponible</p>
        </div>
      </div>
    </footer>
  );
}
