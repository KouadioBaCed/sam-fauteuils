import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';
import type { Category } from '@/types';

interface CategoryPillsProps {
  categories: Category[];
  /** Currently selected category slug. Use 'all' to select "Toutes". */
  selected: string;
  onSelect: (slug: string) => void;
}

export function CategoryPills({
  categories,
  selected,
  onSelect,
}: CategoryPillsProps) {
  const items: Array<{ slug: string; name: string }> = [
    { slug: 'all', name: 'Toutes les catégories' },
    ...categories.map((c) => ({ slug: c.slug, name: c.name })),
  ];

  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {items.map(({ slug, name }) => {
        const isActive = selected === slug;
        return (
          <button
            key={slug}
            onClick={() => onSelect(slug)}
            className={cn(
              'relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2',
              isActive ? 'text-white' : 'text-ink-muted hover:text-ink',
            )}
          >
            {isActive && (
              <motion.span
                layoutId="active-category-pill"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute inset-0 -z-10 rounded-full bg-brand-700 shadow-sm"
              />
            )}
            {!isActive && (
              <span className="absolute inset-0 -z-10 rounded-full bg-white ring-1 ring-slate-200" />
            )}
            {name}
          </button>
        );
      })}
    </div>
  );
}
