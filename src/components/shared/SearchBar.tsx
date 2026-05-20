import { Search, X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Rechercher un fauteuil…',
  className,
}: SearchBarProps) {
  return (
    <div
      className={cn(
        'group flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white pl-4 pr-2 shadow-sm transition-all focus-within:border-accent-400 focus-within:shadow-ring',
        className,
      )}
    >
      <Search size={16} className="text-slate-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        type="search"
        className="h-full w-full bg-transparent text-sm text-ink placeholder:text-slate-400 focus:outline-none"
        aria-label="Rechercher"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Effacer la recherche"
          className="grid h-7 w-7 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
