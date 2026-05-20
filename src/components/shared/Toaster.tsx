import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{
        style: {
          borderRadius: '12px',
          fontFamily: 'inherit',
          fontSize: '14px',
        },
        classNames: {
          toast: 'shadow-elevated',
        },
      }}
    />
  );
}
