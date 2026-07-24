import { pgTable, uuid, varchar, text, numeric, integer, date, timestamp, index, pgEnum, boolean } from 'drizzle-orm/pg-core';

export const recurringExpenseStatusEnum = pgEnum('recurring_expense_status', ['active', 'paused', 'archived']);
export const recurringExpenseBudgetBucketEnum = pgEnum('recurring_expense_budget_bucket', ['needs', 'wants', 'savings']);

export const recurringExpenses = pgTable('recurring_expenses', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  vendor: varchar('vendor', { length: 255 }),
  accountNumber: varchar('account_number', { length: 50 }),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).notNull().default('PLN'),
  dueDay: integer('due_day').notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date'),
  category: varchar('category', { length: 100 }),
  budgetBucket: recurringExpenseBudgetBucketEnum('budget_bucket').notNull().default('needs'),
  isAutopay: boolean('is_autopay').notNull().default(false),
  notes: text('notes'),
  status: recurringExpenseStatusEnum('status').notNull().default('active'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => ({
  statusIdx: index('recurring_expenses_status_idx').on(table.status),
  dueDayIdx: index('recurring_expenses_due_day_idx').on(table.dueDay),
}));

export type RecurringExpense = typeof recurringExpenses.$inferSelect;
export type NewRecurringExpense = typeof recurringExpenses.$inferInsert;