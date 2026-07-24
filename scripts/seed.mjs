#!/usr/bin/env node
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function seed() {
  console.log('🌱 Checking if database needs seeding...');

  const countResult = await db.execute(sql`select count(*) as c from loans`);
  const count = parseInt(countResult.rows[0]?.c || '0', 10);
  if (count > 0) {
    console.log('✅ Database already has data, skipping seed.');
    return;
  }

  console.log('🌱 Seeding demo data...');

  const loansData = [
    {
      name: 'Kredyt hipoteczny PKO BP',
      bank: 'PKO BP',
      account_number: '12 3456 7890 1234 5678 9012 3456',
      total_amount: '250000.00',
      remaining_amount: '230000.00',
      monthly_payment: '1850.00',
      interest_rate: '5.50',
      currency: 'PLN',
      start_date: '2025-01-15',
      payment_day: 15,
      total_payments: 240,
      paid_payments: 6,
      status: 'active',
      category: 'mortgage',
    },
    {
      name: 'Kredyt samochodowy ING',
      bank: 'ING Bank Śląski',
      account_number: '98 7654 3210 0987 6543 2109 8765',
      total_amount: '60000.00',
      remaining_amount: '45000.00',
      monthly_payment: '1200.00',
      interest_rate: '4.20',
      currency: 'PLN',
      start_date: '2025-03-01',
      payment_day: 1,
      total_payments: 60,
      paid_payments: 4,
      status: 'active',
      category: 'car',
    },
    {
      name: 'Karta kredytowa mBank',
      bank: 'mBank',
      account_number: null,
      total_amount: '5000.00',
      remaining_amount: '5000.00',
      monthly_payment: '500.00',
      interest_rate: '12.00',
      currency: 'PLN',
      start_date: '2026-07-01',
      payment_day: new Date().getDate(),
      total_payments: 10,
      paid_payments: 0,
      status: 'active',
      category: 'personal',
    },
  ];

  for (const loan of loansData) {
    const r = await db.execute(sql`
      INSERT INTO loans (
        name, bank, account_number, total_amount, remaining_amount, monthly_payment,
        interest_rate, currency, start_date, payment_day, total_payments, paid_payments,
        status, category
      ) VALUES (
        ${loan.name}, ${loan.bank}, ${loan.account_number}, ${loan.total_amount},
        ${loan.remaining_amount}, ${loan.monthly_payment}, ${loan.interest_rate},
        ${loan.currency}, ${loan.start_date}, ${loan.payment_day}, ${loan.total_payments},
        ${loan.paid_payments}, ${loan.status}, ${loan.category}
      )
      RETURNING id, name, start_date, payment_day, monthly_payment, paid_payments
    `);

    const created = r.rows[0];
    console.log(`  ✓ Created loan: ${created.name}`);

    const startDate = new Date(created.start_date + 'T00:00:00');
    const paymentDay = created.payment_day;
    const monthlyPayment = created.monthly_payment;
    const paidPayments = created.paid_payments;
    const loanId = created.id;

    for (let i = 0; i < 12; i++) {
      const dueDate = new Date(startDate.getFullYear(), startDate.getMonth() + i, paymentDay);
      if (dueDate.getDate() !== paymentDay) {
        dueDate.setDate(0);
      }
      const dueStr = dueDate.toISOString().split('T')[0];
      const isPaid = i < paidPayments;

      await db.execute(sql`
        INSERT INTO payments (loan_id, installment_number, due_date, amount, paid_amount, paid_date, status)
        VALUES (${loanId}, ${i + 1}, ${dueStr}, ${monthlyPayment},
          ${isPaid ? monthlyPayment : null}, ${isPaid ? dueStr : null}, ${isPaid ? 'paid' : 'pending'})
      `);
    }

    const nextDueResult = await db.execute(sql`
      SELECT MIN(due_date) as next_date FROM payments WHERE loan_id = ${loanId} AND status = 'pending'
    `);
    if (nextDueResult.rows[0]?.next_date) {
      await db.execute(sql`
        UPDATE loans SET next_payment_date = ${nextDueResult.rows[0].next_date} WHERE id = ${loanId}
      `);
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