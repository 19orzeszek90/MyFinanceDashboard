import { db } from '@/db';
import { payments, loans } from '@/db/schema';
import { eq, and, asc, sql, inArray } from 'drizzle-orm';
import type { UpdatePaymentInput } from '@/lib/validation';

export async function getPayments(options: {
  loanId?: string;
  status?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}) {
  const conditions = [];
  if (options.loanId) conditions.push(eq(payments.loanId, options.loanId));
  if (options.status) conditions.push(eq(payments.status, options.status as any));
  if (options.from) conditions.push(sql`${payments.dueDate} >= ${options.from}`);
  if (options.to) conditions.push(sql`${payments.dueDate} <= ${options.to}`);

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, countResult] = await Promise.all([
    db.select()
      .from(payments)
      .where(where)
      .orderBy(asc(payments.dueDate), asc(payments.installmentNumber))
      .limit(options.limit ?? 20)
      .offset(options.offset ?? 0),
    db.select({ count: sql<number>`count(*)` })
      .from(payments)
      .where(where),
  ]);

  return {
    payments: rows,
    total: Number(countResult[0].count),
  };
}

export async function getPaymentById(id: string) {
  const [payment] = await db.select().from(payments).where(eq(payments.id, id));
  return payment ?? null;
}

export async function markPaymentAsPaid(
  id: string,
  data: { paidDate?: string; paidAmount?: number; notes?: string }
) {
  // Get current payment to use its amount if paidAmount not specified
  const current = await getPaymentById(id);
  if (!current) throw new Error('Payment not found');

  const updateData: Record<string, any> = {
    status: 'paid',
    paidDate: data.paidDate ?? new Date().toISOString().split('T')[0],
    paidAmount: data.paidAmount !== undefined ? String(data.paidAmount) : current.amount,
  };
  if (data.notes !== undefined) updateData.notes = data.notes;

  const [updated] = await db.update(payments)
    .set(updateData)
    .where(eq(payments.id, id))
    .returning();

  if (updated) {
    // Update loan paidPayments count and remaining amount for paid payment
    const paidAmount = data.paidAmount ?? parseFloat(updated.amount);
    await updateLoanPaymentProgress(updated.loanId);
  }

  return updated;
}

export async function updatePayment(id: string, data: UpdatePaymentInput) {
  const updateData: Record<string, any> = {};
  if (data.status !== undefined) updateData.status = data.status;
  if (data.paidDate !== undefined) updateData.paidDate = data.paidDate;
  if (data.paidAmount !== undefined) updateData.paidAmount = String(data.paidAmount);
  if ((data as any).amount !== undefined) updateData.amount = String((data as any).amount);
  if (data.dueDate !== undefined) updateData.dueDate = data.dueDate;
  if (data.notes !== undefined) updateData.notes = data.notes;

  const [updated] = await db.update(payments)
    .set(updateData)
    .where(eq(payments.id, id))
    .returning();

  if (updated) {
    await updateLoanPaymentProgress(updated.loanId);
  }

  return updated;
}

export async function bulkUpdatePayments(
  paymentIds: string[],
  data: { status: string; paidDate?: string }
) {
  const updateData: Record<string, any> = {
    status: data.status,
  };
  if (data.paidDate) updateData.paidDate = data.paidDate;

  if (data.status === 'paid') {
    // Set paidAmount = amount for each payment when marking as paid
    const toUpdate = await db.select({ id: payments.id, amount: payments.amount })
      .from(payments)
      .where(inArray(payments.id, paymentIds));
    for (const p of toUpdate) {
      await db.update(payments)
        .set({ ...updateData, paidAmount: p.amount })
        .where(eq(payments.id, p.id));
    }
  } else {
    await db.update(payments)
      .set(updateData)
      .where(inArray(payments.id, paymentIds));
  }

  // Fetch the first updated payment to get the loanId for progress update
  const [first] = await db.select({ loanId: payments.loanId })
    .from(payments)
    .where(inArray(payments.id, paymentIds))
    .limit(1);

  if (first) {
    await updateLoanPaymentProgress(first.loanId);
  }

  return [];
}

export async function deletePayment(id: string) {
  const [payment] = await db.delete(payments).where(eq(payments.id, id)).returning();
  if (payment) {
    await updateLoanPaymentProgress(payment.loanId);
  }
}

export async function getPaymentWithLoan(id: string) {
  const [result] = await db.select({
    payment: payments,
    loanName: loans.name,
    loanBank: loans.bank,
    loanCurrency: loans.currency,
  })
    .from(payments)
    .leftJoin(loans, eq(payments.loanId, loans.id))
    .where(eq(payments.id, id));

  return result ?? null;
}

async function updateLoanPaymentProgress(loanId: string) {
  const [result] = await db.select({
    paidCount: sql<number>`count(*) filter (where ${payments.status} = 'paid')`,
    scheduleTotal: sql<string>`coalesce(sum(${payments.amount}), '0')`,
    totalPaid: sql<string>`coalesce(sum(coalesce(${payments.paidAmount}, ${payments.amount})) filter (where ${payments.status} = 'paid'), '0')`,
    remainingBySchedule: sql<string>`coalesce(sum(${payments.amount}) filter (where ${payments.status} <> 'paid'), '0')`,
    nextDue: sql<string | null>`min(${payments.dueDate}) filter (where ${payments.status} = 'pending')`,
  })
    .from(payments)
    .where(eq(payments.loanId, loanId));

  const loan = await db.select().from(loans).where(eq(loans.id, loanId)).then(r => r[0]);
  if (!loan) return;

  const scheduleTotal = roundMoney(parseFloat(result.scheduleTotal));
  const remaining = roundMoney(parseFloat(result.remainingBySchedule));

  await db.update(loans)
    .set({
      paidPayments: result.paidCount,
      totalAmount: scheduleTotal.toFixed(2),
      remainingAmount: remaining.toFixed(2),
      nextPaymentDate: result.nextDue,
      ...(Number(result.paidCount) >= Number(loan.totalPayments) ? { status: 'paid' } : {}),
    })
    .where(eq(loans.id, loanId));
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}