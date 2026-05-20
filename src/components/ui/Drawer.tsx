import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll';
import { drawerVariants, overlayVariants } from '@/constants/motion';
import { cn } from '@/utils/cn';
import { IconButton } from './IconButton';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  side?: 'right' | 'left';
  width?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  side = 'right',
  width = 'max-w-md',
  children,
  footer,
}: DrawerProps) {
  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100]">
          <motion.div
            className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            aria-hidden
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            variants={
              side === 'right'
                ? drawerVariants
                : {
                    hidden: { x: '-100%' },
                    visible: { x: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
                    exit: { x: '-100%', transition: { duration: 0.22 } },
                  }
            }
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              'absolute top-0 flex h-full w-full flex-col bg-white shadow-elevated',
              width,
              side === 'right' ? 'right-0' : 'left-0',
            )}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
              {title ? (
                <h2 className="text-base font-semibold text-ink">{title}</h2>
              ) : (
                <span />
              )}
              <IconButton label="Fermer" variant="ghost" size="sm" onClick={onClose}>
                <X size={18} />
              </IconButton>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin">{children}</div>
            {footer && (
              <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-4">
                {footer}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
