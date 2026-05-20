import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

type Tone = 'brand' | 'accent' | 'neutral' | 'warning' | 'danger';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

const tones: Record<Tone, string> = {
  brand: 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100',
  accent: 'bg-accent-50 text-accent-700 ring-1 ring-inset ring-accent-100',
  neutral: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200',
  warning: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-100',
  danger: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-100',
};

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
