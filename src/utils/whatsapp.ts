import { APP_CONFIG } from '@/constants/config';
import type { CartItem, CustomerInfo } from '@/types';
import { formatPrice } from './format';

interface BuildOrderArgs {
  customer: CustomerInfo;
  items: CartItem[];
}

export function buildOrderMessage({ customer, items }: BuildOrderArgs): string {
  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  const lines = [
    '🛋️ *NOUVELLE COMMANDE — SAM FAUTEUILS*',
    '',
    `👤 *Client :* ${customer.name}`,
    `📱 *Téléphone :* ${customer.phone}`,
    `📍 *Adresse :* ${customer.address}`,
    '',
    '🛍️ *Détails de la commande*',
  ];

  items.forEach((item, index) => {
    const subtotal = item.product.price * item.quantity;
    lines.push('');
    lines.push(`${index + 1}. *${item.product.title}*`);
    lines.push(`   • Quantité : ${item.quantity}`);
    lines.push(`   • Prix unitaire : ${formatPrice(item.product.price)}`);
    lines.push(`   • Sous-total : ${formatPrice(subtotal)}`);
  });

  lines.push('');
  lines.push(`💰 *TOTAL : ${formatPrice(total)}*`);

  if (customer.notes && customer.notes.trim().length > 0) {
    lines.push('');
    lines.push(`📝 *Notes :* ${customer.notes.trim()}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${APP_CONFIG.contact.whatsappNumber}?text=${encoded}`;
}

export function sendOrderViaWhatsApp(args: BuildOrderArgs): void {
  const message = buildOrderMessage(args);
  const url = buildWhatsAppUrl(message);
  window.open(url, '_blank', 'noopener,noreferrer');
}
