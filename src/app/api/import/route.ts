import { NextRequest } from 'next/server';
import { pool } from '@/db';
import { successResponse, errorResponse } from '@/lib/api-utils';
import { createStoredFileName, ensureDocumentStorageRoot, getDocumentStorageRoot } from '@/lib/document-storage';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.loans || !Array.isArray(body.loans)) {
      return errorResponse('Invalid import format: expected { loans: [...], payments: [...], recurringExpenses?: [...], budgetSettings?: {...}, obligationDocuments?: [...] }', 400);
    }

    const importLoans = body.loans as any[];
    const importPayments = (body.payments || []) as any[];
    const importRecurringExpenses = (body.recurringExpenses || []) as any[];
    const importBudgetSettings = body.budgetSettings as Record<string, unknown> | undefined;
    const importObligationDocuments = (body.obligationDocuments || []) as any[];

    if (importLoans.length === 0) {
      return errorResponse('No loans to import', 400);
    }

    // Use a transaction for atomicity
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Map loan fields from export format (snake_case in DB) to DB columns
      for (const loan of importLoans) {
        await client.query(
          `INSERT INTO loans (
            id, name, bank, account_number, total_amount, remaining_amount,
            monthly_payment, interest_rate, currency, start_date, end_date,
            next_payment_date, payment_day, total_payments, paid_payments,
            status, category, description, created_at, updated_at, archived_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
          ON CONFLICT (id) DO UPDATE SET
            name = EXCLUDED.name, bank = EXCLUDED.bank,
            remaining_amount = EXCLUDED.remaining_amount,
            paid_payments = EXCLUDED.paid_payments,
            status = EXCLUDED.status`,
          [
            loan.id, loan.name, loan.bank, loan.accountNumber,
            loan.totalAmount, loan.remainingAmount, loan.monthlyPayment,
            loan.interestRate, loan.currency || 'PLN', loan.startDate,
            loan.endDate, loan.nextPaymentDate, loan.paymentDay,
            loan.totalPayments, loan.paidPayments, loan.status,
            loan.category, loan.description, loan.createdAt,
            loan.updatedAt, loan.archivedAt
          ]
        );
      }

      // Import payments
      for (const payment of importPayments) {
        await client.query(
          `INSERT INTO payments (
            id, loan_id, installment_number, due_date, paid_date,
            amount, paid_amount, status, notes, created_at, updated_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
          ON CONFLICT (id) DO NOTHING`,
          [
            payment.id, payment.loanId, payment.installmentNumber,
            payment.dueDate, payment.paidDate, payment.amount,
            payment.paidAmount, payment.status, payment.notes,
            payment.createdAt, payment.updatedAt
          ]
        );
      }

      for (const expense of importRecurringExpenses) {
        await client.query(
          `INSERT INTO recurring_expenses (
            id, name, vendor, account_number, amount, currency, due_day,
            start_date, end_date, category, budget_bucket, is_autopay, notes, status,
            created_at, updated_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
          ON CONFLICT (id) DO UPDATE SET
            name = EXCLUDED.name,
            vendor = EXCLUDED.vendor,
            account_number = EXCLUDED.account_number,
            amount = EXCLUDED.amount,
            currency = EXCLUDED.currency,
            due_day = EXCLUDED.due_day,
            start_date = EXCLUDED.start_date,
            end_date = EXCLUDED.end_date,
            category = EXCLUDED.category,
            budget_bucket = EXCLUDED.budget_bucket,
            is_autopay = EXCLUDED.is_autopay,
            notes = EXCLUDED.notes,
            status = EXCLUDED.status`,
          [
            expense.id,
            expense.name,
            expense.vendor,
            expense.accountNumber,
            expense.amount,
            expense.currency,
            expense.dueDay,
            expense.startDate,
            expense.endDate,
            expense.category,
            expense.budgetBucket || 'needs',
            expense.isAutopay,
            expense.notes,
            expense.status,
            expense.createdAt,
            expense.updatedAt,
          ]
        );
      }

      if (importBudgetSettings) {
        await client.query(
          `INSERT INTO budget_settings (
            id, monthly_net_income, secondary_income, irregular_income_buffer, available_funds, salary_day, currency
          ) VALUES ($1,$2,$3,$4,$5,$6,$7)
          ON CONFLICT (id) DO UPDATE SET
            monthly_net_income = EXCLUDED.monthly_net_income,
            secondary_income = EXCLUDED.secondary_income,
            irregular_income_buffer = EXCLUDED.irregular_income_buffer,
            available_funds = EXCLUDED.available_funds,
            salary_day = EXCLUDED.salary_day,
            currency = EXCLUDED.currency`,
          [
            1,
            String(importBudgetSettings.monthlyNetIncome ?? 0),
            String(importBudgetSettings.secondaryIncome ?? 0),
            String(importBudgetSettings.irregularIncomeBuffer ?? 0),
            String(importBudgetSettings.availableFunds ?? 0),
            Number(importBudgetSettings.salaryDay ?? 1),
            String(importBudgetSettings.currency ?? 'PLN'),
          ]
        );
      }

      if (importObligationDocuments.length > 0) {
        await ensureDocumentStorageRoot();

        for (const doc of importObligationDocuments) {
          const ownerType = doc.ownerType === 'recurring_expense' ? 'recurring_expense' : 'loan';
          const storedName = createStoredFileName(String(doc.fileName || 'document'));
          const contentBase64 = typeof doc.contentBase64 === 'string' ? doc.contentBase64 : null;

          if (contentBase64) {
            const absPath = path.join(getDocumentStorageRoot(), storedName);
            const fileBuffer = Buffer.from(contentBase64, 'base64');
            await writeFile(absPath, fileBuffer);
          }

          await client.query(
            `INSERT INTO obligation_documents (
              id, owner_type, owner_id, file_name, stored_name, mime_type, size_bytes, uploaded_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
            ON CONFLICT (id) DO UPDATE SET
              owner_type = EXCLUDED.owner_type,
              owner_id = EXCLUDED.owner_id,
              file_name = EXCLUDED.file_name,
              stored_name = EXCLUDED.stored_name,
              mime_type = EXCLUDED.mime_type,
              size_bytes = EXCLUDED.size_bytes,
              uploaded_at = EXCLUDED.uploaded_at`,
            [
              String(doc.id),
              ownerType,
              String(doc.ownerId),
              String(doc.fileName || 'document'),
              storedName,
              String(doc.mimeType || 'application/octet-stream'),
              Number(doc.sizeBytes || 0),
              doc.uploadedAt ? new Date(doc.uploadedAt) : new Date(),
            ]
          );
        }
      }

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    return successResponse({
      loansImported: importLoans.length,
      paymentsImported: importPayments.length,
      recurringExpensesImported: importRecurringExpenses.length,
      budgetSettingsImported: importBudgetSettings ? 1 : 0,
      obligationDocumentsImported: importObligationDocuments.length,
    });
  } catch (error) {
    console.error('POST /api/import error:', error);
    return errorResponse('Import failed: ' + (error instanceof Error ? error.message : 'unknown error'), 500);
  }
}
