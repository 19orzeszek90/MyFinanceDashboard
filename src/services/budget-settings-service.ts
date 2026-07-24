import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { budgetSettings } from '@/db/schema';
import type { BudgetSettingsInput } from '@/lib/validation';

export async function getBudgetSettings() {
  const [existing] = await db.select().from(budgetSettings).where(eq(budgetSettings.id, 1)).limit(1);

  if (existing) {
    return existing;
  }

  const [created] = await db.insert(budgetSettings)
    .values({
      id: 1,
      monthlyNetIncome: '0',
      secondaryIncome: '0',
      irregularIncomeBuffer: '0',
      availableFunds: '0',
      salaryDay: 1,
      currency: 'PLN',
    })
    .returning();

  return created;
}

export async function updateBudgetSettings(data: BudgetSettingsInput) {
  const [updated] = await db.insert(budgetSettings)
    .values({
      id: 1,
      monthlyNetIncome: data.monthlyNetIncome.toFixed(2),
      secondaryIncome: data.secondaryIncome.toFixed(2),
      irregularIncomeBuffer: data.irregularIncomeBuffer.toFixed(2),
      availableFunds: data.availableFunds.toFixed(2),
      salaryDay: data.salaryDay,
      currency: data.currency,
    })
    .onConflictDoUpdate({
      target: budgetSettings.id,
      set: {
        monthlyNetIncome: data.monthlyNetIncome.toFixed(2),
        secondaryIncome: data.secondaryIncome.toFixed(2),
        irregularIncomeBuffer: data.irregularIncomeBuffer.toFixed(2),
        availableFunds: data.availableFunds.toFixed(2),
        salaryDay: data.salaryDay,
        currency: data.currency,
      },
    })
    .returning();

  return updated;
}

export function toBudgetSettingsDto(settings: {
  monthlyNetIncome: string;
  secondaryIncome: string;
  irregularIncomeBuffer: string;
  availableFunds: string;
  salaryDay: number;
  currency: string;
}) {
  return {
    monthlyNetIncome: parseFloat(settings.monthlyNetIncome),
    secondaryIncome: parseFloat(settings.secondaryIncome),
    irregularIncomeBuffer: parseFloat(settings.irregularIncomeBuffer),
    availableFunds: parseFloat(settings.availableFunds),
    salaryDay: settings.salaryDay,
    currency: settings.currency,
  };
}