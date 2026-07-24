import { NextRequest } from 'next/server';
import { createRecurringExpense, getRecurringExpenses } from '@/services/recurring-expense-service';
import { createRecurringExpenseSchema, recurringExpenseQuerySchema } from '@/lib/validation';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = recurringExpenseQuerySchema.safeParse({
      status: searchParams.get('status') || undefined,
      search: searchParams.get('search') || undefined,
      limit: searchParams.get('limit') || 20,
      offset: searchParams.get('offset') || 0,
    });

    if (!query.success) {
      return errorResponse('Invalid query parameters', 400, 'VALIDATION_ERROR',
        query.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const result = await getRecurringExpenses(query.data);
    return successResponse(result.recurringExpenses, 200, {
      total: result.total,
      limit: query.data.limit,
      offset: query.data.offset,
    });
  } catch (error) {
    console.error('GET /api/recurring-expenses error:', error);
    return errorResponse('Failed to fetch recurring expenses', 500, 'INTERNAL_ERROR');
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createRecurringExpenseSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse('Invalid recurring expense data', 400, 'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const expense = await createRecurringExpense(parsed.data);
    return successResponse(expense, 201);
  } catch (error) {
    console.error('POST /api/recurring-expenses error:', error);
    return errorResponse('Failed to create recurring expense', 500, 'INTERNAL_ERROR');
  }
}