import { pgTable, uuid, varchar, text, numeric, integer, date, timestamp, pgEnum, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { payments } from './payments';

export const loanStatusEnum = pgEnum('loan_status', ['active', 'archived', 'paid', 'defaulted']);

export const loans = pgTable('loans', {
  id: uuid('id').defaultRandom().primaryKey(),

  name: varchar('name', { length: 255 }).notNull(),
  bank: varchar('bank', { length: 255 }).notNull(),
  accountNumber: varchar('account_number', { length: 50 }),

  principalAmount: numeric('principal_amount', { precision: 12, scale: 2 }),
  totalAmount: numeric('total_amount', { precision: 12, scale: 2 }).notNull(),
  remainingAmount: numeric('remaining_amount', { precision: 12, scale: 2 }).notNull(),
  monthlyPayment: numeric('monthly_payment', { precision: 12, scale: 2 }).notNull(),
  interestRate: numeric('interest_rate', { precision: 5, scale: 2 }),
  currency: varchar('currency', { length: 3 }).notNull().default('PLN'),

  startDate: date('start_date').notNull(),
  endDate: date('end_date'),
  nextPaymentDate: date('next_payment_date'),
  paymentDay: integer('payment_day').notNull(),

  totalPayments: integer('total_payments').notNull(),
  paidPayments: integer('paid_payments').notNull().default(0),

  status: loanStatusEnum('status').notNull().default('active'),

  description: text('description'),
  category: varchar('category', { length: 100 }),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
  archivedAt: timestamp('archived_at'),
}, (table) => ({
  statusIdx: index('loans_status_idx').on(table.status),
  nextPaymentIdx: index('loans_next_payment_idx').on(table.nextPaymentDate),
}));

export const loansRelations = relations(loans, ({ many }) => ({
  payments: many(payments),
}));

export type Loan = typeof loans.$inferSelect;
export type NewLoan = typeof loans.$inferInsert;