import { db } from '@/db';
import { recurringExpenses } from '@/db/schema';
import { and, asc, eq, ilike, or, sql } from 'drizzle-orm';
import type { CreateRecurringExpenseInput, UpdateRecurringExpenseInput } from '@/lib/validation';

export async function getRecurringExpenses(options: {
  status?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const conditions = [];

  if (options.status) {
    conditions.push(eq(recurringExpenses.status, options.status as any));
  }

  if (options.search) {
    conditions.push(
      or(
        ilike(recurringExpenses.name, `%${options.search}%`),
        ilike(recurringExpenses.vendor, `%${options.search}%`),
        ilike(recurringExpenses.accountNumber, `%${options.search}%`)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, countResult] = await Promise.all([
    db.select()
      .from(recurringExpenses)
      .where(where)
      .orderBy(asc(recurringExpenses.dueDay), asc(recurringExpenses.name))
      .limit(options.limit ?? 20)
      .offset(options.offset ?? 0),
    db.select({ count: sql<number>`count(*)` })
      .from(recurringExpenses)
      .where(where),
  ]);

  return {
    recurringExpenses: rows,
    total: Number(countResult[0].count),
  };
}

export async function getRecurringExpenseById(id: string) {
  const [expense] = await db.select().from(recurringExpenses).where(eq(recurringExpenses.id, id));
  return expense ?? null;
}

export async function createRecurringExpense(data: CreateRecurringExpenseInput) {
  const [expense] = await db.insert(recurringExpenses)
    .values({
      name: data.name,
      vendor: data.vendor ?? null,
      accountNumber: data.accountNumber ?? null,
      amount: String(data.amount),
      currency: data.currency,
      dueDay: data.dueDay,
      startDate: data.startDate,
      endDate: data.endDate ?? null,
      category: data.category ?? null,
      budgetBucket: data.budgetBucket ?? 'needs',
      isAutopay: data.isAutopay ?? false,
      notes: data.notes ?? null,
      status: data.status ?? 'active',
    })
    .returning();

  return expense;
}

export async function updateRecurringExpense(id: string, data: UpdateRecurringExpenseInput) {
  const updateData: Record<string, unknown> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.vendor !== undefined) updateData.vendor = data.vendor || null;
  if (data.accountNumber !== undefined) updateData.accountNumber = data.accountNumber || null;
  if (data.amount !== undefined) updateData.amount = String(data.amount);
  if (data.currency !== undefined) updateData.currency = data.currency;
  if (data.dueDay !== undefined) updateData.dueDay = data.dueDay;
  if (data.startDate !== undefined) updateData.startDate = data.startDate;
  if (data.endDate !== undefined) updateData.endDate = data.endDate || null;
  if (data.category !== undefined) updateData.category = data.category || null;
  if (data.budgetBucket !== undefined) updateData.budgetBucket = data.budgetBucket;
  if (data.isAutopay !== undefined) updateData.isAutopay = data.isAutopay;
  if (data.notes !== undefined) updateData.notes = data.notes || null;
  if (data.status !== undefined) updateData.status = data.status;

  const [expense] = await db.update(recurringExpenses)
    .set(updateData)
    .where(eq(recurringExpenses.id, id))
    .returning();

  return expense ?? null;
}

export async function deleteRecurringExpense(id: string) {
  const [expense] = await db.delete(recurringExpenses)
    .where(eq(recurringExpenses.id, id))
    .returning();

  return expense ?? null;
}