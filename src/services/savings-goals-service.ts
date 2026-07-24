import { db } from '@/db';
import { savingsGoals, savingsAccounts } from '@/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { createSavingsGoalSchema, updateSavingsGoalSchema, type CreateSavingsGoalInput, type UpdateSavingsGoalInput } from '@/lib/validation-savings-goals';

export interface SavingsGoalWithProgress {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
  notes: string | null;
  status: 'active' | 'achieved' | 'archived';
  includePension: boolean;
  createdAt: string;
  updatedAt: string;
  progress: number; // 0-100
}

export async function listSavingsGoals(): Promise<SavingsGoalWithProgress[]> {
  const rows = await db
    .select()
    .from(savingsGoals)
    .where(eq(savingsGoals.status, 'active'))
    .orderBy(sql`${savingsGoals.createdAt} ASC`);

  // Derive current savings total from active accounts
  const [nonPension] = await db
    .select({ total: sql<string>`coalesce(sum(cast(${savingsAccounts.currentValue} as decimal(12,2))), '0')` })
    .from(savingsAccounts)
    .where(and(eq(savingsAccounts.status, 'active'), eq(savingsAccounts.isPension, false)));

  const [pension] = await db
    .select({ total: sql<string>`coalesce(sum(cast(${savingsAccounts.currentValue} as decimal(12,2))), '0')` })
    .from(savingsAccounts)
    .where(and(eq(savingsAccounts.status, 'active'), eq(savingsAccounts.isPension, true)));

  const baseTotal = parseFloat(nonPension?.total ?? '0');
  const pensionTotal = parseFloat(pension?.total ?? '0');

  return rows.map((g) => {
    const currentAmount = g.includePension ? baseTotal + pensionTotal : baseTotal;
    const target = parseFloat(g.targetAmount.toString());
    const progress = target > 0 ? Math.min(100, Math.round((currentAmount / target) * 100)) : 0;
    return {
      id: g.id,
      name: g.name,
      targetAmount: target,
      currentAmount,
      deadline: g.deadline,
      notes: g.notes,
      status: g.status,
      includePension: g.includePension,
      createdAt: g.createdAt.toISOString(),
      updatedAt: g.updatedAt.toISOString(),
      progress,
    };
  });
}

export async function createSavingsGoal(input: CreateSavingsGoalInput) {
  const parsed = createSavingsGoalSchema.parse(input);
  const [goal] = await db.insert(savingsGoals).values({
    name: parsed.name,
    targetAmount: parsed.targetAmount.toString(),
    deadline: parsed.deadline ?? null,
    notes: parsed.notes ?? null,
    includePension: parsed.includePension ?? false,
  }).returning();
  return goal;
}

export async function updateSavingsGoal(id: string, input: UpdateSavingsGoalInput) {
  const parsed = updateSavingsGoalSchema.parse(input);
  const [goal] = await db
    .update(savingsGoals)
    .set({
      ...(parsed.name !== undefined ? { name: parsed.name } : {}),
      ...(parsed.targetAmount !== undefined ? { targetAmount: parsed.targetAmount.toString() } : {}),
      ...(parsed.deadline !== undefined ? { deadline: parsed.deadline } : {}),
      ...(parsed.notes !== undefined ? { notes: parsed.notes } : {}),
      ...(parsed.includePension !== undefined ? { includePension: parsed.includePension } : {}),
      ...(parsed.status !== undefined ? { status: parsed.status } : {}),
      updatedAt: new Date(),
    })
    .where(eq(savingsGoals.id, id))
    .returning();
  return goal;
}

export async function deleteSavingsGoal(id: string) {
  await db.delete(savingsGoals).where(eq(savingsGoals.id, id));
}
