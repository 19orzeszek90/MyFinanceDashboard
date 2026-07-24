export const APP_NAME = 'My Finance Dashboard';
export const DEFAULT_CURRENCY = 'PLN';
export const SUPPORTED_CURRENCIES = ['PLN', 'EUR', 'USD', 'GBP', 'CHF'] as const;
export const SUPPORTED_LOCALES = ['pl', 'en'] as const;
export const DEFAULT_LOCALE = 'pl';

export const LOAN_CATEGORIES = [
  'mortgage',
  'car',
  'personal',
  'student',
  'business',
  'other',
] as const;

export const PAGINATION_DEFAULT_LIMIT = 20;
export const PAGINATION_MAX_LIMIT = 100;