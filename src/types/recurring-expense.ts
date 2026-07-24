export interface RecurringExpense {
  id: string;
  name: string;
  vendor: string | null;
  accountNumber: string | null;
  amount: string;
  currency: string;
  dueDay: number;
  startDate: string;
  endDate: string | null;
  category: string | null;
  budgetBucket: 'needs' | 'wants' | 'savings';
  isAutopay: boolean;
  notes: string | null;
  status: 'active' | 'paused' | 'archived';
  createdAt: string;
  updatedAt: string;
  documentsCount?: number;
}