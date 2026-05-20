import { forwardRef, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  hint?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, className, id, ...props },
  ref,
) {
  const inputId = id ?? props.name;
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        aria-invalid={!!error}
        className={cn(
          'w-full resize-none rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm transition-all',
          'placeholder:text-slate-400',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:border-transparent',
          error
            ? 'border-red-300 focus-visible:ring-red-400'
            : 'border-slate-200 hover:border-slate-300',
          className,
        )}
        {...props}
      />
      {(error || hint) && (
        <p
          className={cn(
            'mt-1.5 text-xs',
            error ? 'text-red-600' : 'text-slate-500',
          )}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
});
