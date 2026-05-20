import { ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { IconButton } from '@/components/ui';
import { ServiceError } from '@/services/errors';
import {
  deleteProductImage,
  uploadProductImage,
} from '@/services/storage';
import { cn } from '@/utils/cn';

interface ProductImagePickerProps {
  value: string;
  onChange: (url: string) => void;
  /** Optional path prefix in the bucket, e.g. product slug. */
  prefix?: string;
  /** Called with the picker's reported error message (if any). */
  onError?: (message: string) => void;
}

/**
 * Drag-and-drop / click-to-pick image uploader for the admin Product form.
 *
 * - Client-side compresses to WebP before upload (see services/storage).
 * - Stores the resulting public URL in the form state.
 * - When the admin replaces an image we attempt to delete the previous file
 *   from the bucket (best-effort — failures are logged, not surfaced).
 */
export function ProductImagePicker({
  value,
  onChange,
  prefix,
  onError,
}: ProductImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const pickFile = () => inputRef.current?.click();

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      const msg = 'Le fichier doit être une image.';
      onError?.(msg);
      toast.error(msg);
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      const msg = 'Image trop volumineuse (max 8 Mo).';
      onError?.(msg);
      toast.error(msg);
      return;
    }
    const previous = value;
    setBusy(true);
    try {
      const result = await uploadProductImage(file, { prefix });
      onChange(result.publicUrl);
      onError?.('');
      if (previous && previous !== result.publicUrl) {
        // Best-effort cleanup of the old object. Don't await long if it errors.
        deleteProductImage(previous).catch((e) =>
          console.warn('[storage] cleanup failed', e),
        );
      }
    } catch (e) {
      const msg =
        e instanceof ServiceError ? e.message : 'Échec de l’upload.';
      onError?.(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) void handleFile(file);
      }}
      className={cn(
        'group relative aspect-square overflow-hidden rounded-2xl border-2 border-dashed bg-slate-50 transition-colors',
        dragOver ? 'border-accent-500 bg-accent-50/40' : 'border-slate-200',
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = '';
        }}
      />

      {value ? (
        <>
          <img
            src={value}
            alt="Aperçu produit"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/55 via-transparent to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              type="button"
              onClick={pickFile}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm hover:bg-white"
            >
              <Upload size={13} /> Remplacer
            </button>
            <IconButton
              label="Retirer"
              size="sm"
              type="button"
              variant="default"
              onClick={() => {
                const previous = value;
                onChange('');
                if (previous) {
                  deleteProductImage(previous).catch((e) =>
                    console.warn('[storage] cleanup failed', e),
                  );
                }
              }}
              className="bg-white/95 text-red-500 hover:bg-white"
            >
              <Trash2 size={14} />
            </IconButton>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={pickFile}
          disabled={busy}
          className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink-subtle transition-colors hover:text-ink"
        >
          {busy ? (
            <Loader2 size={20} className="animate-spin text-accent-500" />
          ) : (
            <ImageIcon size={22} />
          )}
          <p className="text-xs font-medium">
            {busy ? 'Compression & upload…' : 'Cliquer ou glisser une image'}
          </p>
          <p className="text-[10px] text-ink-subtle">JPG, PNG, WebP · max 8 Mo</p>
        </button>
      )}

      {busy && value && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-white/55 backdrop-blur-sm">
          <Loader2 size={20} className="animate-spin text-accent-500" />
        </div>
      )}
    </div>
  );
}
