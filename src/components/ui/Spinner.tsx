import { cn } from '@/utils/cn';

export function Spinner({
  size = 20,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-label="Chargement"
      className={cn(
        'inline-block animate-spin rounded-full border-2 border-current border-r-transparent text-accent-500',
        className,
      )}
      style={{ width: size, height: size }}
    />
  );
}
