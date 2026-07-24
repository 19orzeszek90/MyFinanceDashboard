import { NextRequest } from 'next/server';
import { createSavingsAccount, getSavingsAccounts } from '@/services/savings-service';
import { createSavingsAccountSchema, savingsAccountQuerySchema } from '@/lib/validation';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = savingsAccountQuerySchema.safeParse({
      status: searchParams.get('status') || undefined,
      accountType: searchParams.get('accountType') || undefined,
      search: searchParams.get('search') || undefined,
      limit: searchParams.get('limit') || 20,
      offset: searchParams.get('offset') || 0,
    });

    if (!query.success) {
      return errorResponse('Invalid query parameters', 400, 'VALIDATION_ERROR',
        query.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const result = await getSavingsAccounts(query.data);
    return successResponse(result.savingsAccounts, 200, {
      total: result.total,
      limit: query.data.limit,
      offset: query.data.offset,
    });
  } catch (error) {
    console.error('GET /api/savings error:', error);
    return errorResponse('Failed to fetch savings accounts', 500, 'INTERNAL_ERROR');
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createSavingsAccountSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse('Invalid savings account data', 400, 'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const account = await createSavingsAccount(parsed.data);
    return successResponse(account, 201);
  } catch (error) {
    console.error('POST /api/savings error:', error);
    return errorResponse('Failed to create savings account', 500, 'INTERNAL_ERROR');
  }
}