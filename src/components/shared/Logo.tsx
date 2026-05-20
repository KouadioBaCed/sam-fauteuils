import { APP_CONFIG } from '@/constants/config';
import { cn } from '@/utils/cn';

interface LogoProps {
  variant?: 'default' | 'inverted' | 'compact';
  className?: string;
}

export function Logo({ variant = 'default', className }: LogoProps) {
  const inverted = variant === 'inverted';
  const compact = variant === 'compact';
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span
        className={cn(
          'relative grid place-items-center overflow-hidden rounded-xl ring-1',
          compact ? 'h-9 w-9' : 'h-11 w-11',
          inverted ? 'bg-white/10 ring-white/20' : 'bg-white ring-slate-200',
        )}
      >
        <img
          src={APP_CONFIG.brand.logo}
          alt={APP_CONFIG.brand.name}
          className="h-full w-full object-cover"
          loading="eager"
        />
      </span>
      {!compact && (
        <div className="leading-tight">
          <p
            className={cn(
              'text-base font-semibold tracking-tight',
              inverted ? 'text-white' : 'text-brand-700',
            )}
          >
            {APP_CONFIG.brand.name}
          </p>
          <p
            className={cn(
              'text-[11px] uppercase tracking-[0.18em]',
              inverted ? 'text-white/70' : 'text-ink-subtle',
            )}
          >
            Maison &amp; bureau
          </p>
        </div>
      )}
    </div>
  );
}
