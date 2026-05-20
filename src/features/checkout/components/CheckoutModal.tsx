import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, MessageCircle, MessageSquare, Phone, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button, Input, Modal, Textarea } from '@/components/ui';
import { selectCartTotal, useCartStore } from '@/features/cart/store/cartStore';
import { formatPrice } from '@/utils/format';
import { sendOrderViaWhatsApp } from '@/utils/whatsapp';
import { checkoutSchema, type CheckoutFormValues } from '../schema';

export function CheckoutModal() {
  const open = useCartStore((s) => s.isCheckoutOpen);
  const close = useCartStore((s) => s.closeCheckout);
  const items = useCartStore((s) => s.items);
  const total = useCartStore(selectCartTotal);
  const clear = useCartStore((s) => s.clear);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { name: '', phone: '', address: '', notes: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    sendOrderViaWhatsApp({ customer: values, items });
    toast.success('Commande envoyée !', {
      description: 'WhatsApp s’est ouvert dans un nouvel onglet.',
    });
    clear();
    reset();
    close();
  });

  return (
    <Modal
      open={open && items.length > 0}
      onClose={close}
      size="lg"
      title="Finaliser la commande"
      description="Vos informations seront envoyées sur WhatsApp."
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <section className="rounded-2xl bg-slate-50 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Récapitulatif
          </p>
          <ul className="space-y-1.5 text-sm">
            {items.map((item) => (
              <li key={item.product.id} className="flex justify-between gap-3">
                <span className="truncate text-ink-muted">
                  {item.product.title} × {item.quantity}
                </span>
                <span className="font-medium text-ink">
                  {formatPrice(item.product.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-sm font-semibold">
            <span>Total</span>
            <span className="text-base text-brand-700">{formatPrice(total)}</span>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nom complet"
            placeholder="ex : Aminata Koné"
            autoComplete="name"
            leftIcon={<User size={16} />}
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Téléphone"
            type="tel"
            placeholder="+225 ..."
            autoComplete="tel"
            leftIcon={<Phone size={16} />}
            error={errors.phone?.message}
            {...register('phone')}
          />
        </div>
        <Input
          label="Adresse de livraison"
          placeholder="Quartier, ville, repère…"
          autoComplete="street-address"
          leftIcon={<MapPin size={16} />}
          error={errors.address?.message}
          {...register('address')}
        />
        <Textarea
          label={
            <span className="inline-flex items-center gap-1">
              <MessageSquare size={14} /> Notes (optionnel)
            </span>
          }
          rows={3}
          placeholder="Instructions, préférences, créneau…"
          error={errors.notes?.message}
          {...register('notes')}
        />

        <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
          <Button type="button" variant="outline" onClick={close}>
            Annuler
          </Button>
          <Button
            type="submit"
            loading={isSubmitting}
            leftIcon={<MessageCircle size={18} />}
            size="lg"
          >
            Envoyer via WhatsApp
          </Button>
        </div>
      </form>
    </Modal>
  );
}
