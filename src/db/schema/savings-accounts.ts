import { pgTable, uuid, varchar, numeric, text, date, timestamp, index, pgEnum, boolean } from 'drizzle-orm/pg-core';

export const savingsAccountTypeEnum = pgEnum('savings_account_type', [
  'term_deposit',
  'cash',
  'retirement',
  'investment',
  'other',
]);

export const savingsAccountStatusEnum = pgEnum('savings_account_status', [
  'active',
  'closed',
  'archived',
]);

export const savingsAccounts = pgTable('savings_accounts', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  accountType: savingsAccountTypeEnum('account_type').notNull().default('cash'),
  institution: varchar('institution', { length: 255 }),
  accountNumber: varchar('account_number', { length: 50 }),
  isPension: boolean('is_pension').notNull().default(false),
  currency: varchar('currency', { length: 3 }).notNull().default('PLN'),
  currentValue: numeric('current_value', { precision: 12, scale: 2 }).notNull().default('0'),
  originalValue: numeric('original_value', { precision: 12, scale: 2 }).notNull().default('0'),
  interestRate: numeric('interest_rate', { precision: 5, scale: 2 }),
  startDate: date('start_date'),
  endDate: date('end_date'),
  notes: text('notes'),
  status: savingsAccountStatusEnum('status').notNull().default('active'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => ({
  statusIdx: index('savings_accounts_status_idx').on(table.status),
  typeIdx: index('savings_accounts_type_idx').on(table.accountType),
}));

// Phase 2: holdings table for stock/ETF quantities (future Yahoo Finance integration)
export const savingsHoldings = pgTable('savings_holdings', {
  id: uuid('id').defaultRandom().primaryKey(),
  accountId: uuid('account_id').notNull().references(() => savingsAccounts.id, { onDelete: 'cascade' }),
  ticker: varchar('ticker', { length: 20 }).notNull(),
  name: varchar('name', { length: 255 }),
  quantity: numeric('quantity', { precision: 15, scale: 4 }).notNull().default('0'),
  avgPrice: numeric('avg_price', { precision: 12, scale: 4 }),
  currency: varchar('currency', { length: 3 }).notNull().default('PLN'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => ({
  accountIdx: index('savings_holdings_account_idx').on(table.accountId),
  tickerIdx: index('savings_holdings_ticker_idx').on(table.ticker),
}));

export type SavingsAccount = typeof savingsAccounts.$inferSelect;
export type NewSavingsAccount = typeof savingsAccounts.$inferInsert;
export type SavingsHolding = typeof savingsHoldings.$inferSelect;
export type NewSavingsHolding = typeof savingsHoldings.$inferInsert;