import { pgTable, integer, numeric, varchar, timestamp } from 'drizzle-orm/pg-core';

export const budgetSettings = pgTable('budget_settings', {
  id: integer('id').primaryKey().notNull().default(1),
  monthlyNetIncome: numeric('monthly_net_income', { precision: 12, scale: 2 }).notNull().default('0'),
  secondaryIncome: numeric('secondary_income', { precision: 12, scale: 2 }).notNull().default('0'),
  irregularIncomeBuffer: numeric('irregular_income_buffer', { precision: 12, scale: 2 }).notNull().default('0'),
  availableFunds: numeric('available_funds', { precision: 12, scale: 2 }).notNull().default('0'),
  salaryDay: integer('salary_day').notNull().default(1),
  currency: varchar('currency', { length: 3 }).notNull().default('PLN'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
});

export type BudgetSettings = typeof budgetSettings.$inferSelect;
export type NewBudgetSettings = typeof budgetSettings.$inferInsert;