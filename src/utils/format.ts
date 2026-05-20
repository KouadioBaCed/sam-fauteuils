import { APP_CONFIG } from '@/constants/config';

const currencyFormatter = new Intl.NumberFormat(APP_CONFIG.currency.locale, {
  style: 'currency',
  currency: APP_CONFIG.currency.code,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatPrice(value: number): string {
  return currencyFormatter.format(value);
}

const dateFormatter = new Intl.DateTimeFormat(APP_CONFIG.currency.locale, {
  year: 'numeric',
  month: 'short',
  day: '2-digit',
});

export function formatDate(value: string | Date): string {
  return dateFormatter.format(typeof value === 'string' ? new Date(value) : value);
}

export function initialsFrom(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
