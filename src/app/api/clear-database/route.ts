import { db } from '@/db';
import { loans, payments, recurringExpenses, budgetSettings, obligationDocuments } from '@/db/schema';
import { sql } from 'drizzle-orm';
import { successResponse, errorResponse } from '@/lib/api-utils';
import { getDocumentStorageRoot } from '@/lib/document-storage';
import { rm } from 'node:fs/promises';

export async function POST() {
  try {
    // Delete child or independent records first, then loans.
    await db.delete(payments);
    await db.delete(recurringExpenses);
    await db.delete(obligationDocuments);
    await db.delete(budgetSettings);
    await db.delete(loans);

    try {
      await rm(getDocumentStorageRoot(), { recursive: true, force: true });
    } catch {
      // File cleanup is best-effort.
    }

    // Also reset sequences if any
    await db.execute(sql`ALTER SEQUENCE IF EXISTS loans_id_seq RESTART WITH 1`);

    return successResponse({ cleared: true });
  } catch (error) {
    console.error('POST /api/clear-database error:', error);
    return errorResponse('Failed to clear database: ' + (error instanceof Error ? error.message : 'unknown error'), 500);
  }
}
