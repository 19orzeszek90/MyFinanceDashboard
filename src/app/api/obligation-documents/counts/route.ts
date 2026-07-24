import { and, eq, inArray, sql } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import { db } from '@/db';
import { obligationDocuments } from '@/db/schema';
import { errorResponse, successResponse } from '@/lib/api-utils';

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ownerTypeRaw = searchParams.get('ownerType');
    const ownerIdsRaw = searchParams.get('ownerIds');

    if ((ownerTypeRaw !== 'loan' && ownerTypeRaw !== 'recurring_expense') || !ownerIdsRaw) {
      return errorResponse('Invalid query parameters', 400, 'VALIDATION_ERROR');
    }

    const ownerIds = ownerIdsRaw
      .split(',')
      .map((id) => id.trim())
      .filter((id) => id.length > 0 && isValidUuid(id));

    if (!ownerIds.length) {
      return successResponse({});
    }

    const rows = await db
      .select({
        ownerId: obligationDocuments.ownerId,
        count: sql<number>`count(*)::int`,
      })
      .from(obligationDocuments)
      .where(and(eq(obligationDocuments.ownerType, ownerTypeRaw), inArray(obligationDocuments.ownerId, ownerIds)))
      .groupBy(obligationDocuments.ownerId);

    const counts = ownerIds.reduce<Record<string, number>>((acc, id) => {
      acc[id] = 0;
      return acc;
    }, {});

    for (const row of rows) {
      counts[row.ownerId] = row.count;
    }

    return successResponse(counts);
  } catch (error) {
    console.error('GET /api/obligation-documents/counts error:', error);
    return errorResponse('Failed to fetch document counts', 500, 'INTERNAL_ERROR');
  }
}
