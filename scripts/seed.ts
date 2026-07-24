import { db } from '../src/db';
import { loans, payments } from '../src/db/schema';
import { eq, sql } from 'drizzle-orm';

async function seed() {
  console.log('🌱 Checking if database needs seeding...');

  const [existing] = await db.select({ count: sql<number>`count(*)` }).from(loans);
  if (Number(existing.count) > 0) {
    console.log('✅ Database already has data, skipping seed.');
    return;
  }

  console.log('🌱 Seeding demo data...');

  const now = new Date();

  const demoLoans = [
    {
      name: 'Kredyt hipoteczny PKO BP',
      bank: 'PKO BP',
      accountNumber: '12 3456 7890 1234 5678 9012 3456',
      principalAmount: '200000.00',
      totalAmount: '250000.00',
      remainingAmount: '230000.00',
      monthlyPayment: '1850.00',
      interestRate: '5.50',
      currency: 'PLN',
      startDate: '2025-01-15',
      paymentDay: 15,
      totalPayments: 240,
      paidPayments: 6,
      status: 'active',
      category: 'mortgage',
    },
    {
      name: 'Kredyt samochodowy ING',
      bank: 'ING Bank Śląski',
      accountNumber: '98 7654 3210 0987 6543 2109 8765',
      principalAmount: '50000.00',
      totalAmount: '60000.00',
      remainingAmount: '45000.00',
      monthlyPayment: '1200.00',
      interestRate: '4.20',
      currency: 'PLN',
      startDate: '2025-03-01',
      paymentDay: 1,
      totalPayments: 60,
      paidPayments: 4,
      status: 'active',
      category: 'car',
    },
    {
      name: 'Karta kredytowa mBank',
      bank: 'mBank',
      principalAmount: '4500.00',
      totalAmount: '5000.00',
      remainingAmount: '5000.00',
      monthlyPayment: '500.00',
      interestRate: '12.00',
      currency: 'PLN',
      startDate: '2026-07-01',
      paymentDay: now.getDate(),
      totalPayments: 10,
      paidPayments: 0,
      status: 'active',
      category: 'personal',
    },
  ];

  for (const loanData of demoLoans) {
    const [loan] = await db.insert(loans).values(loanData).returning();
    console.log(`  ✓ Created loan: ${loan.name}`);

    const startDate = new Date(loan.startDate + 'T00:00:00');
    for (let i = 0; i < 12; i++) {
      const dueDate = new Date(startDate.getFullYear(), startDate.getMonth() + i, loan.paymentDay);
      if (dueDate.getDate() !== loan.paymentDay) {
        dueDate.setDate(0);
      }
      const dueStr = dueDate.toISOString().split('T')[0];

      const isPaid = i < loan.paidPayments;
      const paidDate = isPaid ? dueStr : null;

      await db.insert(payments).values({
        loanId: loan.id,
        installmentNumber: i + 1,
        dueDate: dueStr,
        amount: loan.monthlyPayment,
        // paidAmount: isPaid ? loan.monthlyPayment : null,
        paidDate,
        status: isPaid ? 'paid' : 'pending',
      });
    }

    const [nextDue] = await db.select({
      nextDate: sql<string>`min(due_date) filter (where status = 'pending')`,
    }).from(payments)
      .where(eq(payments.loanId, loan.id));

    if (nextDue?.nextDate) {
      await db.update(loans)
        .set({ nextPaymentDate: nextDue.nextDate })
        .where(eq(loans.id, loan.id));
    }
  }

  console.log('✅ Seed complete! Created 3 loans with 12 monthly payments each.');
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  });