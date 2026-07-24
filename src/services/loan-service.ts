import { db } from '@/db';
import { loans, payments } from '@/db/schema';
import { and, eq, ne, ilike, or, asc, desc, sql, lte, gte } from 'drizzle-orm';
import type { CreateLoanInput, UpdateLoanInput } from '@/lib/validation';

export async function getLoans(options: {
  status?: string;
  sortBy?: string;
  sortOrder?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const conditions = [];
  if (options.status) {
    conditions.push(eq(loans.status, options.status as any));
  }
  if (options.search) {
    conditions.push(
      or(
        ilike(loans.name, `%${options.search}%`),
        ilike(loans.bank, `%${options.search}%`),
        ilike(loans.accountNumber, `%${options.search}%`)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const sortColumn = (() => {
    switch (options.sortBy) {
      case 'name': return loans.name;
      case 'amount': return loans.totalAmount;
      case 'nextPaymentDate': return loans.nextPaymentDate;
      default: return loans.createdAt;
    }
  })();

  const sortDir = options.sortOrder === 'asc' ? asc : desc;

  const [rows, countResult] = await Promise.all([
    db.select()
      .from(loans)
      .where(where)
      .orderBy(sortDir(sortColumn))
      .limit(options.limit ?? 20)
      .offset(options.offset ?? 0),
    db.select({ count: sql<number>`count(*)` })
      .from(loans)
      .where(where),
  ]);

  return {
    loans: rows,
    total: Number(countResult[0].count),
  };
}

export async function getLoanById(id: string) {
  const [loan] = await db.select().from(loans).where(eq(loans.id, id));
  return loan ?? null;
}

export async function getLoanWithPayments(id: string) {
  const loan = await getLoanById(id);
  if (!loan) return null;

  const loanPayments = await db.select()
    .from(payments)
    .where(eq(payments.loanId, id))
    .orderBy(asc(payments.installmentNumber));

  return { ...loan, payments: loanPayments };
}

export async function createLoan(data: CreateLoanInput, initialPaidInstallments?: number[]) {
  const remainingAmount = data.totalAmount;
  const paidPayments = 0;

  const [loan] = await db.insert(loans).values({
    name: data.name,
    bank: data.bank,
    accountNumber: data.accountNumber ?? null,
    principalAmount: String(data.principalAmount),
    totalAmount: String(data.totalAmount),
    remainingAmount: String(remainingAmount),
    monthlyPayment: String(data.monthlyPayment),
    interestRate: data.interestRate !== undefined ? String(data.interestRate) : null,
    currency: data.currency ?? 'PLN',
    startDate: data.startDate,
    paymentDay: data.paymentDay,
    totalPayments: data.totalPayments,
    paidPayments,
    category: data.category ?? null,
    description: data.description ?? null,
  }).returning();

  // Auto-generate payment schedule
  const generatedPayments = generatePaymentSchedule(
    loan.id,
    data.startDate,
    data.paymentDay,
    data.totalPayments,
    data.monthlyPayment
  );

  await db.insert(payments).values(generatedPayments);

  // Set next payment date
  if (generatedPayments.length > 0) {
    await db.update(loans)
      .set({ nextPaymentDate: generatedPayments[0].dueDate })
      .where(eq(loans.id, loan.id));
  }

  return getLoanWithPayments(loan.id);
}

export async function updateLoan(id: string, data: UpdateLoanInput) {
  const existingLoan = await getLoanById(id);
  if (!existingLoan) return null;

  const updateData: Record<string, any> = {};

  if (data.name !== undefined) updateData.name = data.name;
  if (data.bank !== undefined) updateData.bank = data.bank;
  if (data.accountNumber !== undefined) updateData.accountNumber = data.accountNumber;
  if (data.principalAmount !== undefined) updateData.principalAmount = String(data.principalAmount);
  if (data.totalAmount !== undefined) updateData.totalAmount = String(data.totalAmount);
  if (data.monthlyPayment !== undefined) updateData.monthlyPayment = String(data.monthlyPayment);
  if (data.interestRate !== undefined) updateData.interestRate = String(data.interestRate);
  if (data.currency !== undefined) updateData.currency = data.currency;
  if (data.startDate !== undefined) updateData.startDate = data.startDate;
  if (data.paymentDay !== undefined) updateData.paymentDay = data.paymentDay;
  if (data.totalPayments !== undefined) updateData.totalPayments = data.totalPayments;
  if (data.category !== undefined) updateData.category = data.category;
  if (data.description !== undefined) updateData.description = data.description;

  await db.update(loans)
    .set(updateData)
    .where(eq(loans.id, id));

  const effectiveStartDate = data.startDate ?? existingLoan.startDate;
  const effectivePaymentDay = data.paymentDay ?? existingLoan.paymentDay;
  const effectiveTotalPayments = data.totalPayments ?? existingLoan.totalPayments;
  const effectiveMonthlyPayment = data.monthlyPayment ?? parseFloat(existingLoan.monthlyPayment);

  const scheduleChanged =
    data.startDate !== undefined ||
    data.paymentDay !== undefined ||
    data.totalPayments !== undefined ||
    data.monthlyPayment !== undefined;

  if (scheduleChanged) {
    await syncLoanSchedule(id, {
      startDate: effectiveStartDate,
      paymentDay: effectivePaymentDay,
      totalPayments: effectiveTotalPayments,
      monthlyPayment: effectiveMonthlyPayment,
    });
  }

  if (data.totalAmount !== undefined || scheduleChanged) {
    await recalculateLoanAggregates(id);
  }

  return getLoanById(id);
}

export async function archiveLoan(id: string) {
  await db.update(loans)
    .set({
      status: 'archived',
      archivedAt: new Date(),
    })
    .where(eq(loans.id, id));
}

export async function deleteLoan(id: string) {
  await db.delete(loans).where(eq(loans.id, id));
}

export async function updateLoanStatus(id: string, status: string) {
  await db.update(loans)
    .set({ status: status as any })
    .where(eq(loans.id, id));
}

/**
 * Recalculate and fix loan's remaining amount based on actual paid payments
 * Useful for fixing data consistency issues from previous bugs
 */
export async function fixLoanRemainingAmount(id: string) {
  const loan = await getLoanById(id);
  if (!loan) throw new Error('Loan not found');

  // Calculate total paid from all paid payments
  const [result] = await db.select({
    totalPaid: sql<string>`coalesce(sum(coalesce(${payments.paidAmount}, ${payments.amount})) filter (where ${payments.status} = 'paid'), '0')`,
  })
    .from(payments)
    .where(eq(payments.loanId, id));

  const totalPaid = parseFloat(result.totalPaid);
  const remaining = roundMoney(Math.max(0, parseFloat(loan.totalAmount) - totalPaid));
  const remainingStr = remaining.toFixed(2);

  // Only update if it differs
  if (Math.abs(parseFloat(loan.remainingAmount) - remaining) > 0.001) {
    await db.update(loans)
      .set({ remainingAmount: remainingStr })
      .where(eq(loans.id, id));
    return { fixed: true, oldValue: loan.remainingAmount, newValue: remainingStr };
  }

  return { fixed: false, value: loan.remainingAmount };
}

async function syncLoanSchedule(
  loanId: string,
  params: {
    startDate: string;
    paymentDay: number;
    totalPayments: number;
    monthlyPayment: number;
  }
) {
  const existing = await db.select()
    .from(payments)
    .where(eq(payments.loanId, loanId))
    .orderBy(asc(payments.installmentNumber));

  const byInstallment = new Map(existing.map((p) => [p.installmentNumber, p]));
  const generated = generatePaymentSchedule(
    loanId,
    params.startDate,
    params.paymentDay,
    params.totalPayments,
    params.monthlyPayment
  );

  // Ensure each installment up to totalPayments exists and is aligned for non-paid rows.
  for (const target of generated) {
    const current = byInstallment.get(target.installmentNumber);
    if (!current) {
      await db.insert(payments).values(target);
      continue;
    }

    if (current.status !== 'paid') {
      await db.update(payments)
        .set({
          dueDate: target.dueDate,
          amount: target.amount,
        })
        .where(eq(payments.id, current.id));
    }
  }

  // Remove trailing non-paid rows that are now outside totalPayments.
  for (const current of existing) {
    if (current.installmentNumber > params.totalPayments && current.status !== 'paid') {
      await db.delete(payments).where(eq(payments.id, current.id));
    }
  }
}

async function recalculateLoanAggregates(loanId: string) {
  const [loan] = await db.select().from(loans).where(eq(loans.id, loanId));
  if (!loan) return;

  const [result] = await db.select({
    paidCount: sql<number>`count(*) filter (where ${payments.status} = 'paid')`,
    totalPaid: sql<string>`coalesce(sum(coalesce(${payments.paidAmount}, ${payments.amount})) filter (where ${payments.status} = 'paid'), '0')`,
    nextDue: sql<string | null>`min(${payments.dueDate}) filter (where ${payments.status} = 'pending')`,
  })
    .from(payments)
    .where(eq(payments.loanId, loanId));

  const totalPaid = parseFloat(result.totalPaid);
  const remaining = roundMoney(Math.max(0, parseFloat(loan.totalAmount) - totalPaid));
  const isPaid = Number(result.paidCount) >= Number(loan.totalPayments);

  await db.update(loans)
    .set({
      paidPayments: result.paidCount,
      remainingAmount: remaining.toFixed(2),
      nextPaymentDate: result.nextDue,
      status: isPaid ? 'paid' : loan.status === 'paid' ? 'active' : loan.status,
    })
    .where(eq(loans.id, loanId));
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function generatePaymentSchedule(
  loanId: string,
  startDate: string,
  paymentDay: number,
  totalPayments: number,
  monthlyPayment: number
): Array<{
  loanId: string;
  installmentNumber: number;
  dueDate: string;
  amount: string;
  status: 'pending';
}> {
  const start = new Date(startDate + 'T00:00:00');
  const payments: Array<{
    loanId: string;
    installmentNumber: number;
    dueDate: string;
    amount: string;
    status: 'pending';
  }> = [];

  for (let i = 0; i < totalPayments; i++) {
    const dueDate = new Date(start.getFullYear(), start.getMonth() + i, paymentDay);
    // Handle end-of-month edge case (e.g., payment day 31 in a 30-day month)
    if (dueDate.getDate() !== paymentDay) {
      dueDate.setDate(0); // Go to last day of previous month
    }

    const dateStr = dueDate.toISOString().split('T')[0];
    payments.push({
      loanId,
      installmentNumber: i + 1,
      dueDate: dateStr,
      amount: String(monthlyPayment),
      status: 'pending',
    });
  }

  return payments;
}