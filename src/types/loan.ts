export interface Loan {
  id: string;
  name: string;
  bank: string;
  accountNumber: string | null;
  principalAmount: string;
  totalAmount: string;
  remainingAmount: string;
  monthlyPayment: string;
  interestRate: string | null;
  currency: string;
  startDate: string;
  endDate: string | null;
  nextPaymentDate: string | null;
  paymentDay: number;
  totalPayments: number;
  paidPayments: number;
  status: 'active' | 'archived' | 'paid' | 'defaulted';
  description: string | null;
  category: string | null;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
  documentsCount?: number;
}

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

export interface LoanWithPayments extends Loan {
  payments: Payment[];
}

export interface LoanFormData {
  name: string;
  bank: string;
  accountNumber?: string;
  principalAmount: number;
  totalAmount: number;
  monthlyPayment: number;
  interestRate?: number;
  currency?: string;
  startDate: string;
  paymentDay: number;
  totalPayments: number;
  category?: string;
  description?: string;
}