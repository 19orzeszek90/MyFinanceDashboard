import { db } from '@/db';
import { savingsAccounts, savingsHoldings } from '@/db/schema';
import { and, asc, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import type { CreateSavingsAccountInput, UpdateSavingsAccountInput } from '@/lib/validation';

export async function getSavingsAccounts(options: {
  status?: string;
  accountType?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const conditions = [];

  if (options.status) {
    conditions.push(eq(savingsAccounts.status, options.status as any));
  }

  if (options.accountType) {
    conditions.push(eq(savingsAccounts.accountType, options.accountType as any));
  }

  if (options.search) {
    conditions.push(
      or(
        ilike(savingsAccounts.name, `%${options.search}%`),
        ilike(savingsAccounts.institution, `%${options.search}%`),
        ilike(savingsAccounts.accountNumber, `%${options.search}%`),
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, countResult] = await Promise.all([
    db.select()
      .from(savingsAccounts)
      .where(where)
      .orderBy(asc(savingsAccounts.name))
      .limit(options.limit ?? 20)
      .offset(options.offset ?? 0),
    db.select({ count: sql<number>`count(*)` })
      .from(savingsAccounts)
      .where(where),
  ]);

  // Override currentValue with holdings-calculated value when holdings exist
  const accountIds = rows.map(r => r.id);
  if (accountIds.length > 0) {
    const agg = await db.select({
      accountId: savingsHoldings.accountId,
      total: sql<string>`coalesce(sum(cast(${savingsHoldings.quantity} as decimal(15,4)) * coalesce(cast(${savingsHoldings.avgPrice} as decimal(12,4)), 0)), '0')`,
      count: sql<number>`count(*)`,
    })
      .from(savingsHoldings)
      .where(inArray(savingsHoldings.accountId, accountIds))
      .groupBy(savingsHoldings.accountId);

    const holdingMap = new Map<string, string>();
    for (const a of agg) {
      holdingMap.set(a.accountId, a.total);
    }

    const enriched = rows.map((r) => {
      const hVal = holdingMap.get(r.id);
      if (hVal && parseFloat(hVal) > 0) {
        return { ...r, currentValue: hVal, originalValue: hVal };
      }
      return r;
    });

    return {
      savingsAccounts: enriched,
      total: Number(countResult[0].count),
    };
  }

  return {
    savingsAccounts: rows,
    total: Number(countResult[0].count),
  };
}

export async function getSavingsAccountById(id: string) {
  const [account] = await db.select().from(savingsAccounts).where(eq(savingsAccounts.id, id));
  return account ?? null;
}

export async function createSavingsAccount(data: CreateSavingsAccountInput) {
  const values: Record<string, unknown> = {
    name: data.name,
    accountType: data.accountType ?? 'cash',
    institution: data.institution ?? null,
    isPension: data.isPension ?? false,
    currency: data.currency,
    interestRate: data.interestRate !== undefined ? String(data.interestRate) : null,
    startDate: data.startDate ?? null,
    endDate: data.endDate ?? null,
    notes: data.notes ?? null,
    status: data.status ?? 'active',
  };

  // Only include value fields if they exist (for instruments, these will be null)
  if (data.currentValue !== null && data.currentValue !== undefined) {
    values.currentValue = String(data.currentValue);
  }
  if (data.originalValue !== null && data.originalValue !== undefined) {
    values.originalValue = String(data.originalValue);
  }

  const [account] = await db.insert(savingsAccounts).values(values).returning();

  return account;
}

export async function updateSavingsAccount(id: string, data: UpdateSavingsAccountInput) {
  const updateData: Record<string, unknown> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.accountType !== undefined) updateData.accountType = data.accountType;
  if (data.institution !== undefined) updateData.institution = data.institution || null;
  if (data.accountNumber !== undefined) updateData.accountNumber = data.accountNumber || null;
  if (data.isPension !== undefined) updateData.isPension = data.isPension;
  if (data.currency !== undefined) updateData.currency = data.currency;
  if (data.currentValue !== undefined) updateData.currentValue = String(data.currentValue);
  if (data.originalValue !== undefined) updateData.originalValue = String(data.originalValue);
  if (data.interestRate !== undefined) updateData.interestRate = String(data.interestRate);
  if (data.startDate !== undefined) updateData.startDate = data.startDate || null;
  if (data.endDate !== undefined) updateData.endDate = data.endDate || null;
  if (data.notes !== undefined) updateData.notes = data.notes || null;
  if (data.status !== undefined) updateData.status = data.status;

  const [account] = await db.update(savingsAccounts)
    .set(updateData)
    .where(eq(savingsAccounts.id, id))
    .returning();

  return account ?? null;
}

export async function deleteSavingsAccount(id: string) {
  const [account] = await db.delete(savingsAccounts)
    .where(eq(savingsAccounts.id, id))
    .returning();

  return account ?? null;
}

export async function getSavingsTotalValue() {
  const result = await db.select({
    total: sql<number>`COALESCE(SUM(CAST(current_value AS decimal(12,2))), 0)`,
    totalOriginal: sql<number>`COALESCE(SUM(CAST(original_value AS decimal(12,2))), 0)`,
    count: sql<number>`count(*)`,
  })
    .from(savingsAccounts)
    .where(eq(savingsAccounts.status, 'active'));

  return result[0];
}