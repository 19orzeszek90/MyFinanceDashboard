import { NextRequest } from 'next/server';
import { getLoans, createLoan } from '@/services/loan-service';
import { createLoanSchema, loanQuerySchema } from '@/lib/validation';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = loanQuerySchema.safeParse({
      status: searchParams.get('status') || undefined,
      sortBy: searchParams.get('sortBy') || undefined,
      sortOrder: searchParams.get('sortOrder') || undefined,
      search: searchParams.get('search') || undefined,
      limit: searchParams.get('limit') || 20,
      offset: searchParams.get('offset') || 0,
    });

    if (!query.success) {
      return errorResponse('Invalid query parameters', 400, 'VALIDATION_ERROR', 
        query.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const result = await getLoans(query.data);
    return successResponse(result.loans, 200, {
      total: result.total,
      limit: query.data.limit,
      offset: query.data.offset,
    });
  } catch (error) {
    console.error('GET /api/loans error:', error);
    return errorResponse('Failed to fetch loans', 500, 'INTERNAL_ERROR');
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createLoanSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse('Invalid loan data', 400, 'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const loan = await createLoan(parsed.data);
    return successResponse(loan, 201);
  } catch (error) {
    console.error('POST /api/loans error:', error);
    return errorResponse('Failed to create loan', 500, 'INTERNAL_ERROR');
  }
}