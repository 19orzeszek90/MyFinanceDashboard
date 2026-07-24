export interface Payment {
  id: string;
  loanId: string;
  installmentNumber: number;
  dueDate: string;
  paidDate: string | null;
  amount: string;
  paidAmount: string | null;
  status: 'pending' | 'paid' | 'missed' | 'skipped';
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}