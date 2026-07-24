import { pgTable, uuid, integer, date, numeric, text, timestamp, pgEnum, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { loans } from './loans';

export const paymentStatusEnum = pgEnum('payment_status', ['pending', 'paid', 'missed', 'skipped']);

export const payments = pgTable('payments', {
  id: uuid('id').defaultRandom().primaryKey(),

  loanId: uuid('loan_id').notNull().references(() => loans.id, { onDelete: 'cascade' }),

  installmentNumber: integer('installment_number').notNull(),
  dueDate: date('due_date').notNull(),
  paidDate: date('paid_date'),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  paidAmount: numeric('paid_amount', { precision: 12, scale: 2 }),

  status: paymentStatusEnum('status').notNull().default('pending'),

  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => ({
  loanIdIdx: index('payments_loan_id_idx').on(table.loanId),
  statusIdx: index('payments_status_idx').on(table.status),
  dueDateIdx: index('payments_due_date_idx').on(table.dueDate),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  loan: one(loans, {
    fields: [payments.loanId],
    references: [loans.id],
  }),
}));

export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;