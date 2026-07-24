import { NextRequest } from 'next/server';
import { getPayments, bulkUpdatePayments } from '@/services/payment-service';
import { paymentQuerySchema, bulkPaymentSchema } from '@/lib/validation';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = paymentQuerySchema.safeParse({
      loanId: searchParams.get('loanId') || undefined,
      status: searchParams.get('status') || undefined,
      from: searchParams.get('from') || undefined,
      to: searchParams.get('to') || undefined,
      limit: searchParams.get('limit') || 20,
      offset: searchParams.get('offset') || 0,
    });

    if (!query.success) {
      return errorResponse('Invalid query parameters', 400, 'VALIDATION_ERROR',
        query.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const result = await getPayments(query.data);
    return successResponse(result.payments, 200, {
      total: result.total,
      limit: query.data.limit,
      offset: query.data.offset,
    });
  } catch (error) {
    console.error('GET /api/payments error:', error);
    return errorResponse('Failed to fetch payments', 500, 'INTERNAL_ERROR');
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = bulkPaymentSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse('Invalid bulk payment data', 400, 'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const updated = await bulkUpdatePayments(
      parsed.data.paymentIds,
      { status: parsed.data.status, paidDate: parsed.data.paidDate }
    );
    return successResponse(updated);
  } catch (error) {
    console.error('PATCH /api/payments error:', error);
    return errorResponse('Failed to bulk update payments', 500, 'INTERNAL_ERROR');
  }
}