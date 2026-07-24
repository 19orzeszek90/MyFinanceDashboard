import { z } from 'zod';

export const createLoanSchema = z.object({
  name: z.string().min(2).max(255),
  bank: z.string().min(2).max(255),
  accountNumber: z.string().min(2).max(50).optional(),
  principalAmount: z.number().positive(),
  totalAmount: z.number().positive(),
  monthlyPayment: z.number().positive(),
  interestRate: z.number().min(0).max(100).optional(),
  currency: z.string().length(3).default('PLN'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  paymentDay: z.number().int().min(1).max(31),
  totalPayments: z.number().int().positive(),
  category: z.string().max(100).optional(),
  description: z.string().optional(),
});

export const updateLoanSchema = createLoanSchema.partial();

export const updatePaymentSchema = z.object({
  status: z.enum(['pending', 'paid', 'missed', 'skipped']).optional(),
  paidDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  paidAmount: z.number().positive().optional(),
  amount: z.number().positive().optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notes: z.string().optional(),
});

export const bulkPaymentSchema = z.object({
  paymentIds: z.array(z.string().uuid()).min(1),
  status: z.enum(['paid', 'missed', 'skipped']),
  paidDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const loanQuerySchema = z.object({
  status: z.enum(['active', 'archived', 'paid', 'defaulted']).optional(),
  sortBy: z.enum(['name', 'amount', 'nextPaymentDate', 'createdAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const paymentQuerySchema = z.object({
  loanId: z.string().uuid().optional(),
  status: z.enum(['pending', 'paid', 'missed', 'skipped']).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  limit: z.coerce.number().int().min(1).max(2000).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const createRecurringExpenseSchema = z.object({
  name: z.string().min(2).max(255),
  vendor: z.string().max(255).optional(),
  accountNumber: z.string().max(50).optional(),
  amount: z.number().positive(),
  currency: z.string().length(3).default('PLN'),
  dueDay: z.number().int().min(1).max(31),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  category: z.string().max(100).optional(),
  budgetBucket: z.enum(['needs', 'wants', 'savings']).default('needs'),
  isAutopay: z.boolean().optional(),
  notes: z.string().optional(),
  status: z.enum(['active', 'paused', 'archived']).optional(),
});

export const updateRecurringExpenseSchema = createRecurringExpenseSchema.partial();

export const recurringExpenseQuerySchema = z.object({
  status: z.enum(['active', 'paused', 'archived']).optional(),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const budgetSettingsSchema = z.object({
  monthlyNetIncome: z.number().min(0).default(0),
  secondaryIncome: z.number().min(0).default(0),
  irregularIncomeBuffer: z.number().min(0).default(0),
  availableFunds: z.number().min(0).default(0),
  salaryDay: z.number().int().min(1).max(31).default(1),
  currency: z.string().length(3).default('PLN'),
});

export type CreateLoanInput = z.infer<typeof createLoanSchema>;
export type UpdateLoanInput = z.infer<typeof updateLoanSchema>;
export type UpdatePaymentInput = z.infer<typeof updatePaymentSchema>;
export type CreateRecurringExpenseInput = z.infer<typeof createRecurringExpenseSchema>;
export type UpdateRecurringExpenseInput = z.infer<typeof updateRecurringExpenseSchema>;
export type BudgetSettingsInput = z.infer<typeof budgetSettingsSchema>;

// Savings
export const createSavingsAccountSchema = z.object({
  name: z.string().min(2).max(255),
  accountType: z.enum(['term_deposit', 'cash', 'retirement', 'investment', 'other']).default('cash'),
  trackingMethod: z.enum(['manual', 'instruments']).default('manual'),
  institution: z.string().max(255).optional(),
  accountNumber: z.string().max(50).optional(),
  isPension: z.boolean().optional(),
  currency: z.string().length(3).default('PLN'),
  currentValue: z.number().min(0).optional().nullable(),
  originalValue: z.number().min(0).optional().nullable(),
  interestRate: z.number().min(0).max(100).optional().nullable(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  notes: z.string().optional().nullable(),
  status: z.enum(['active', 'closed', 'archived']).optional(),
}).refine((data) => {
  if (data.trackingMethod === 'manual' && (data.currentValue === undefined || data.currentValue === null || data.originalValue === undefined || data.originalValue === null)) {
    return false;
  }
  return true;
}, {
  message: 'Manual tracking requires currentValue and originalValue',
  path: ['trackingMethod'],
});

// For updates, omit trackingMethod and allow partial updates
export const updateSavingsAccountSchema = z.object({
  name: z.string().min(2).max(255).optional(),
  accountType: z.enum(['term_deposit', 'cash', 'retirement', 'investment', 'other']).optional(),
  institution: z.string().max(255).optional(),
  accountNumber: z.string().max(50).optional(),
  isPension: z.boolean().optional(),
  currency: z.string().length(3).optional(),
  currentValue: z.number().min(0).optional(),
  originalValue: z.number().min(0).optional(),
  interestRate: z.number().min(0).max(100).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notes: z.string().optional(),
  status: z.enum(['active', 'closed', 'archived']).optional(),
});

export const savingsAccountQuerySchema = z.object({
  status: z.enum(['active', 'closed', 'archived']).optional(),
  accountType: z.enum(['term_deposit', 'cash', 'retirement', 'investment', 'other']).optional(),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export type CreateSavingsAccountInput = z.infer<typeof createSavingsAccountSchema>;
export type UpdateSavingsAccountInput = z.infer<typeof updateSavingsAccountSchema>;