export interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface DashboardStats {
  totalDebt: number;
  totalOriginal: number;
  totalPaid: number;
  paidPercentage: number;
  activeLoansCount: number;
  nextPaymentDate: string | null;
  nextPaymentAmount: number | null;
  monthlyTotalOutgoing: number;
  monthlyLoanObligations: number;
  monthlyRecurringCosts: number;
  monthlyFixedCosts: number;
  monthlyIncomeTotal: number;
  availableFundsNow: number;
  upcomingUnpaidThisMonth: number;
  upcomingLoanPaymentsThisMonth: number;
  upcomingRecurringThisMonth: number;
  upcomingRecurringDetails: Array<{
    id: string;
    name: string;
    amount: number;
    dueDay: number;
  }>;
  freeMoneyThisMonth: number;
  daysUntilSalary: number;
  freeMoneyPerDay: number;
  budgetBuckets: Array<{
    name: 'needs' | 'wants' | 'savings';
    amount: number;
    percentage: number;
  }>;
  budgetRule: {
    targets: {
      needs: number;
      wants: number;
      savings: number;
    };
    actual: {
      needs: number;
      wants: number;
      savings: number;
    };
    utilization: {
      needs: number;
      wants: number;
      savings: number;
    };
    remaining: {
      needs: number;
      wants: number;
      savings: number;
    };
  };
  averageInterestRate: number;
  nearestPayments: Array<{
    loanName: string;
    amount: number;
    dueDate: string;
    daysUntilDue: number;
  }>;
  loansByStatus: {
    active: number;
    archived: number;
    paid: number;
    defaulted: number;
  };
  currencySummary: Record<string, number>;
  byBank: Array<{ name: string; value: number }>;
  monthlyProjection: Array<{
    month: string;
    amount: number;
    loanAmount: number;
    recurringAmount: number;
  }>;
  monthlyHistory: Array<{
    month: string;
    amount: number;
    loanAmount: number;
    recurringAmount: number;
  }>;
  savingsTotal: number;
  pensionSavingsTotal: number;
}