export interface SavingsAccount {
  id: string;
  name: string;
  accountType: 'term_deposit' | 'cash' | 'retirement' | 'investment' | 'other';
  institution: string | null;
  accountNumber: string | null;
  isPension: boolean;
  currency: string;
  currentValue: string;
  originalValue: string;
  interestRate: string | null;
  startDate: string | null;
  endDate: string | null;
  notes: string | null;
  status: 'active' | 'closed' | 'archived';
  createdAt: string;
  updatedAt: string;
  holdingsCount?: number;
  trackingMethod?: 'manual' | 'instruments';
}

export interface SavingsHolding {
  id: string;
  accountId: string;
  ticker: string;
  name: string | null;
  quantity: string;
  avgPrice: string | null;
  currency: string;
  createdAt: string;
  updatedAt: string;
}
