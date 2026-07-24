import { db } from '@/db';
import { loans, payments, recurringExpenses, savingsAccounts } from '@/db/schema';
import { eq, sql, and, asc, isNull, or, lte, gte } from 'drizzle-orm';
import type { DashboardStats } from '@/types/api';
import { getBudgetSettings, toBudgetSettingsDto } from '@/services/budget-settings-service';

export async function getDashboardStats(): Promise<DashboardStats> {
  const activeCondition = eq(loans.status, 'active');
  const today = new Date();
  const todayIso = today.toISOString().split('T')[0];
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const monthStartIso = formatIsoDate(monthStart);
  const monthEndIso = formatIsoDate(monthEnd);

  // Total debt (sum of remainingAmount for active loans)
  const [debtResult] = await db.select({
    totalDebt: sql<string>`coalesce(sum(${loans.remainingAmount}), '0')`,
    totalOriginal: sql<string>`coalesce(sum(${loans.totalAmount}), '0')`,
    monthlyTotal: sql<string>`coalesce(sum(${loans.monthlyPayment}), '0')`,
    avgInterest: sql<string>`coalesce(avg(${loans.interestRate}), '0')`,
    activeCount: sql<number>`count(*)`,
  })
    .from(loans)
    .where(activeCondition);

  // All loans
  const [allResult] = await db.select({
    totalOriginalAll: sql<string>`coalesce(sum(${loans.totalAmount}), '0')`,
  })
    .from(loans);

  // Loans by status
  const statusCounts = await db.select({
    status: loans.status,
    count: sql<number>`count(*)`,
  })
    .from(loans)
    .groupBy(loans.status);

  const loansByStatus = {
    active: statusCounts.find(s => s.status === 'active')?.count ?? 0,
    archived: statusCounts.find(s => s.status === 'archived')?.count ?? 0,
    paid: statusCounts.find(s => s.status === 'paid')?.count ?? 0,
    defaulted: statusCounts.find(s => s.status === 'defaulted')?.count ?? 0,
  };

  // Total paid (sum of all paid payment amounts)
  const [paidResult] = await db.select({
    totalPaid: sql<string>`coalesce(sum(coalesce(${payments.paidAmount}, ${payments.amount})), '0')`,
  })
    .from(payments)
    .where(eq(payments.status, 'paid'));

  const totalDebt = parseFloat(debtResult.totalDebt);
  const totalOriginal = parseFloat(allResult.totalOriginalAll);
  const totalPaid = parseFloat(paidResult.totalPaid);
  const paidPercentage = totalOriginal > 0 ? Math.round((totalPaid / totalOriginal) * 100) : 0;
  const monthlyLoanObligations = parseFloat(debtResult.monthlyTotal);

  const [recurringCostsResult] = await db.select({
    monthlyRecurringCosts: sql<string>`coalesce(sum(${recurringExpenses.amount}), '0')`,
  })
    .from(recurringExpenses)
    .where(
      and(
        eq(recurringExpenses.status, 'active'),
        lte(recurringExpenses.startDate, monthEndIso),
        or(isNull(recurringExpenses.endDate), gte(recurringExpenses.endDate, monthStartIso))
      )
    );

  const monthlyRecurringCosts = parseFloat(recurringCostsResult.monthlyRecurringCosts);
  const monthlyFixedCosts = monthlyLoanObligations + monthlyRecurringCosts;
  const monthEndForPendingIso = monthEndIso;

  const [upcomingLoanPaymentsResult] = await db.select({
    total: sql<string>`coalesce(sum(${payments.amount}), '0')`,
  })
    .from(payments)
    .where(
      and(
        eq(payments.status, 'pending'),
        gte(payments.dueDate, todayIso),
        lte(payments.dueDate, monthEndForPendingIso)
      )
    );

  const [upcomingRecurringResult] = await db.select({
    total: sql<string>`coalesce(sum(${recurringExpenses.amount}), '0')`,
  })
    .from(recurringExpenses)
    .where(
      and(
        eq(recurringExpenses.status, 'active'),
        lte(recurringExpenses.startDate, monthEndIso),
        or(isNull(recurringExpenses.endDate), gte(recurringExpenses.endDate, monthStartIso)),
        gte(recurringExpenses.dueDay, today.getDate()),
        lte(recurringExpenses.dueDay, monthEnd.getDate())
      )
    );

  const upcomingRecurringRows = await db.select({
    id: recurringExpenses.id,
    name: recurringExpenses.name,
    amount: recurringExpenses.amount,
    dueDay: recurringExpenses.dueDay,
  })
    .from(recurringExpenses)
    .where(
      and(
        eq(recurringExpenses.status, 'active'),
        lte(recurringExpenses.startDate, monthEndIso),
        or(isNull(recurringExpenses.endDate), gte(recurringExpenses.endDate, monthStartIso)),
        gte(recurringExpenses.dueDay, today.getDate()),
        lte(recurringExpenses.dueDay, monthEnd.getDate())
      )
    )
    .orderBy(asc(recurringExpenses.dueDay), asc(recurringExpenses.name));

  const recurringBucketRows = await db.select({
    budgetBucket: recurringExpenses.budgetBucket,
    total: sql<string>`coalesce(sum(${recurringExpenses.amount}), '0')`,
  })
    .from(recurringExpenses)
    .where(
      and(
        eq(recurringExpenses.status, 'active'),
        lte(recurringExpenses.startDate, monthEndIso),
        or(isNull(recurringExpenses.endDate), gte(recurringExpenses.endDate, monthStartIso))
      )
    )
    .groupBy(recurringExpenses.budgetBucket);

  const recurringBuckets = {
    needs: 0,
    wants: 0,
    savings: 0,
  };

  for (const row of recurringBucketRows) {
    recurringBuckets[row.budgetBucket] = parseFloat(row.total);
  }

  const bucketTotals = {
    needs: monthlyLoanObligations + recurringBuckets.needs,
    wants: recurringBuckets.wants,
    savings: recurringBuckets.savings,
  };

  const totalBudgetBucketAmount = bucketTotals.needs + bucketTotals.wants + bucketTotals.savings;
  const budgetBuckets: DashboardStats['budgetBuckets'] = [
    { name: 'needs', amount: bucketTotals.needs, percentage: totalBudgetBucketAmount > 0 ? Math.round((bucketTotals.needs / totalBudgetBucketAmount) * 100) : 0 },
    { name: 'wants', amount: bucketTotals.wants, percentage: totalBudgetBucketAmount > 0 ? Math.round((bucketTotals.wants / totalBudgetBucketAmount) * 100) : 0 },
    { name: 'savings', amount: bucketTotals.savings, percentage: totalBudgetBucketAmount > 0 ? Math.round((bucketTotals.savings / totalBudgetBucketAmount) * 100) : 0 },
  ];

  const settings = toBudgetSettingsDto(await getBudgetSettings());
  const availableFundsNow = settings.availableFunds;
  const monthlyIncomeTotal = settings.monthlyNetIncome + settings.secondaryIncome + settings.irregularIncomeBuffer;
  const upcomingLoanPaymentsThisMonth = parseFloat(upcomingLoanPaymentsResult.total);
  const upcomingRecurringThisMonth = parseFloat(upcomingRecurringResult.total);
  const upcomingRecurringDetails = upcomingRecurringRows.map((row) => ({
    id: row.id,
    name: row.name,
    amount: parseFloat(row.amount),
    dueDay: row.dueDay,
  }));
  const upcomingUnpaidThisMonth = upcomingLoanPaymentsThisMonth + upcomingRecurringThisMonth;
  const freeMoneyThisMonth = availableFundsNow - upcomingUnpaidThisMonth;

  const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const salaryDayCurrentMonth = Math.min(settings.salaryDay, monthEnd.getDate());
  let nextSalaryDate = new Date(today.getFullYear(), today.getMonth(), salaryDayCurrentMonth);
  if (today.getDate() > salaryDayCurrentMonth) {
    const nextMonthEnd = new Date(today.getFullYear(), today.getMonth() + 2, 0);
    const salaryDayNextMonth = Math.min(settings.salaryDay, nextMonthEnd.getDate());
    nextSalaryDate = new Date(today.getFullYear(), today.getMonth() + 1, salaryDayNextMonth);
  }

  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  const daysUntilSalary = Math.max(0, Math.ceil((nextSalaryDate.getTime() - todayDateOnly.getTime()) / MS_PER_DAY));
  const freeMoneyPerDay = freeMoneyThisMonth / Math.max(daysUntilSalary, 1);
  const budgetRuleTargets = {
    needs: monthlyIncomeTotal * 0.5,
    wants: monthlyIncomeTotal * 0.3,
    savings: monthlyIncomeTotal * 0.2,
  };
  const budgetRuleActual = {
    needs: bucketTotals.needs,
    wants: bucketTotals.wants,
    savings: bucketTotals.savings,
  };
  const budgetRule: DashboardStats['budgetRule'] = {
    targets: budgetRuleTargets,
    actual: budgetRuleActual,
    utilization: {
      needs: budgetRuleTargets.needs > 0 ? Math.round((budgetRuleActual.needs / budgetRuleTargets.needs) * 100) : 0,
      wants: budgetRuleTargets.wants > 0 ? Math.round((budgetRuleActual.wants / budgetRuleTargets.wants) * 100) : 0,
      savings: budgetRuleTargets.savings > 0 ? Math.round((budgetRuleActual.savings / budgetRuleTargets.savings) * 100) : 0,
    },
    remaining: {
      needs: budgetRuleTargets.needs - budgetRuleActual.needs,
      wants: budgetRuleTargets.wants - budgetRuleActual.wants,
      savings: budgetRuleTargets.savings - budgetRuleActual.savings,
    },
  };

  // Next payment
  const [nextPayment] = await db.select({
    dueDate: payments.dueDate,
    amount: payments.amount,
    loanName: loans.name,
  })
    .from(payments)
    .leftJoin(loans, eq(payments.loanId, loans.id))
    .where(
      and(
        eq(payments.status, 'pending'),
        sql`${payments.dueDate} >= ${todayIso}`
      )
    )
    .orderBy(asc(payments.dueDate))
    .limit(1);

  // Nearest upcoming payments (next 5)
  const nearestPaymentsRaw = await db.select({
    loanName: loans.name,
    amount: payments.amount,
    dueDate: payments.dueDate,
  })
    .from(payments)
    .leftJoin(loans, eq(payments.loanId, loans.id))
    .where(
      and(
        eq(payments.status, 'pending'),
        sql`${payments.dueDate} >= ${todayIso}`
      )
    )
    .orderBy(asc(payments.dueDate))
    .limit(5);

  const nearestPayments = nearestPaymentsRaw.map(p => {
    const daysUntilDue = Math.ceil(
      (new Date(p.dueDate + 'T00:00:00').getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    return {
      loanName: p.loanName ?? 'Unknown',
      amount: parseFloat(p.amount),
      dueDate: p.dueDate,
      daysUntilDue,
    };
  });

  // Monthly projection (next 12 months) based on actual loan end dates
  const now = new Date();
  const monthlyProjection: Array<{ month: string; amount: number }> = [];

  // Get all active loans with their terms
  const activeLoanRows = await db.select({
    id: loans.id,
    monthlyPayment: loans.monthlyPayment,
    startDate: loans.startDate,
    totalPayments: loans.totalPayments,
  })
    .from(loans)
    .where(eq(loans.status, 'active'));

  const activeRecurringRows = await db.select({
    amount: recurringExpenses.amount,
    startDate: recurringExpenses.startDate,
    endDate: recurringExpenses.endDate,
  })
    .from(recurringExpenses)
    .where(eq(recurringExpenses.status, 'active'));

  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const projectionMonthStart = new Date(d.getFullYear(), d.getMonth(), 1);
    const projectionMonthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const projectionMonthStartIso = formatIsoDate(projectionMonthStart);
    const projectionMonthEndIso = formatIsoDate(projectionMonthEnd);

    let loanAmount = 0;
    for (const loan of activeLoanRows) {
      const loanStart = new Date(loan.startDate + 'T00:00:00');
      const loanStartMonth = loanStart.getFullYear() * 12 + loanStart.getMonth();
      const currentMonth = d.getFullYear() * 12 + d.getMonth();
      const monthOffset = currentMonth - loanStartMonth;

      // Loan contributes if it has started and hasn't exceeded its total term
      if (monthOffset >= 0 && monthOffset < loan.totalPayments) {
        loanAmount += parseFloat(loan.monthlyPayment);
      }
    }

    let recurringAmount = 0;
    for (const expense of activeRecurringRows) {
      const startsBeforeMonthEnds = expense.startDate <= projectionMonthEndIso;
      const hasNoEndDate = expense.endDate == null;
      const endsAfterMonthStarts = hasNoEndDate || expense.endDate >= projectionMonthStartIso;

      if (startsBeforeMonthEnds && endsAfterMonthStarts) {
        recurringAmount += parseFloat(expense.amount);
      }
    }

    monthlyProjection.push({
      month: monthStr,
      amount: loanAmount + recurringAmount,
      loanAmount,
      recurringAmount,
    });
  }

  // Currency summary
  const currencyRows = await db.select({
    currency: loans.currency,
    total: sql<string>`coalesce(sum(${loans.remainingAmount}), '0')`,
  })
    .from(loans)
    .where(eq(loans.status, 'active'))
    .groupBy(loans.currency);

  const currencySummary: Record<string, number> = {};
  for (const row of currencyRows) {
    currencySummary[row.currency] = parseFloat(row.total);
  }

  // By-bank summary for the donut chart
  const bankRows = await db.select({
    bank: loans.bank,
    total: sql<string>`coalesce(sum(${loans.remainingAmount}), '0')`,
  })
    .from(loans)
    .where(eq(loans.status, 'active'))
    .groupBy(loans.bank);

  const byBank: Array<{ name: string; value: number }> = bankRows.map(r => ({
    name: r.bank,
    value: parseFloat(r.total),
  }));

  // Savings totals
  const [savingsResult] = await db.select({
    total: sql<string>`coalesce(sum(cast(${savingsAccounts.currentValue} as decimal(12,2))), '0')`,
  })
    .from(savingsAccounts)
    .where(
      and(
        eq(savingsAccounts.status, 'active'),
        eq(savingsAccounts.isPension, false)
      )
    );

  const [pensionResult] = await db.select({
    total: sql<string>`coalesce(sum(cast(${savingsAccounts.currentValue} as decimal(12,2))), '0')`,
  })
    .from(savingsAccounts)
    .where(
      and(
        eq(savingsAccounts.status, 'active'),
        eq(savingsAccounts.isPension, true)
      )
    );

  // Monthly history (last 6 months, analytical reconstruction)
  const monthlyHistory: Array<{ month: string; amount: number; loanAmount: number; recurringAmount: number }> = [];
  for (let i = 6; i >= 1; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const histMonthStart = new Date(d.getFullYear(), d.getMonth(), 1);
    const histMonthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const histMonthStartIso = formatIsoDate(histMonthStart);
    const histMonthEndIso = formatIsoDate(histMonthEnd);

    let hLoanAmount = 0;
    for (const loan of activeLoanRows) {
      const loanStart = new Date(loan.startDate + 'T00:00:00');
      const loanStartMonth = loanStart.getFullYear() * 12 + loanStart.getMonth();
      const currentMonth = d.getFullYear() * 12 + d.getMonth();
      const monthOffset = currentMonth - loanStartMonth;
      if (monthOffset >= 0 && monthOffset < loan.totalPayments) {
        hLoanAmount += parseFloat(loan.monthlyPayment);
      }
    }

    let hRecurringAmount = 0;
    for (const expense of activeRecurringRows) {
      const startsBeforeMonthEnds = expense.startDate <= histMonthEndIso;
      const hasNoEndDate = expense.endDate == null;
      const endsAfterMonthStarts = hasNoEndDate || expense.endDate >= histMonthStartIso;
      if (startsBeforeMonthEnds && endsAfterMonthStarts) {
        hRecurringAmount += parseFloat(expense.amount);
      }
    }

    monthlyHistory.push({
      month: monthStr,
      amount: hLoanAmount + hRecurringAmount,
      loanAmount: hLoanAmount,
      recurringAmount: hRecurringAmount,
    });
  }

  return {
    totalDebt,
    totalOriginal,
    totalPaid,
    paidPercentage,
    activeLoansCount: debtResult.activeCount,
    nextPaymentDate: nextPayment?.dueDate ?? null,
    nextPaymentAmount: nextPayment ? parseFloat(nextPayment.amount) : null,
    monthlyTotalOutgoing: monthlyFixedCosts,
    monthlyLoanObligations,
    monthlyRecurringCosts,
    monthlyFixedCosts,
    monthlyIncomeTotal,
    availableFundsNow,
    upcomingUnpaidThisMonth,
    upcomingLoanPaymentsThisMonth,
    upcomingRecurringThisMonth,
    upcomingRecurringDetails,
    freeMoneyThisMonth,
    daysUntilSalary,
    freeMoneyPerDay,
    budgetBuckets,
    budgetRule,
    averageInterestRate: parseFloat(debtResult.avgInterest),
    nearestPayments,
    loansByStatus,
    currencySummary,
    byBank,
    monthlyProjection,
    monthlyHistory,
    savingsTotal: parseFloat(savingsResult.total),
    pensionSavingsTotal: parseFloat(pensionResult.total),
  };
}

function formatIsoDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}