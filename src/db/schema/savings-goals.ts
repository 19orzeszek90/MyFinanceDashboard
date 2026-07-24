import { pgTable, uuid, varchar, numeric, text, timestamp, date, boolean, index, pgEnum } from 'drizzle-orm/pg-core';

export const savingsGoalStatusEnum = pgEnum('savings_goal_status', [
  'active',
  'achieved',
  'archived',
]);

export const savingsGoals = pgTable('savings_goals', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  targetAmount: numeric('target_amount', { precision: 12, scale: 2 }).notNull().default('0'),
  // Optional deadline for the goal
  deadline: date('deadline'),
  // Optional note / description
  notes: text('notes'),
  // Calculated progress is derived from savings total, not stored
  status: savingsGoalStatusEnum('status').notNull().default('active'),
  // Optional: link to savings account types that count toward this goal
  includePension: boolean('include_pension').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => ({
  statusIdx: index('savings_goals_status_idx').on(table.status),
}));

export type SavingsGoal = typeof savingsGoals.$inferSelect;
export type NewSavingsGoal = typeof savingsGoals.$inferInsert;
