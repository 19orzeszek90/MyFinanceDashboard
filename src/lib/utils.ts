import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  amount: number | string,
  currency: string = 'PLN',
  locale: string = 'pl'
): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(date: string | Date, locale: string = 'pl'): string {
  const d = typeof date === 'string' ? new Date(date + 'T00:00:00') : date;
  // Use European (day/month/year) format for English locales by mapping 'en' -> 'en-GB'
  const fmtLocale = locale === 'en' ? 'en-GB' : locale;
  return new Intl.DateTimeFormat(fmtLocale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

export function formatPercent(value: number | string, locale: string = 'pl'): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(num / 100);
}

export function calculateProgress(paid: number | string, total: number | string): number {
  const p = typeof paid === 'string' ? parseFloat(paid) : paid;
  const t = typeof total === 'string' ? parseFloat(total) : total;
  if (t === 0) return 0;
  return Math.min(Math.round((p / t) * 100), 100);
}

export function pluralize(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}

export function getDaysUntil(date: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date + 'T00:00:00');
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}