import { NextRequest } from 'next/server';
import { getLoanWithPayments, updateLoan, archiveLoan, deleteLoan, updateLoanStatus, fixLoanRemainingAmount } from '@/services/loan-service';
import { updateLoanSchema } from '@/lib/validation';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const loan = await getLoanWithPayments(id);
    if (!loan) {
      return errorResponse('Loan not found', 404, 'NOT_FOUND');
    }
    return successResponse(loan);
  } catch (error) {
    console.error(`GET /api/loans/[id] error:`, error);
    return errorResponse('Failed to fetch loan', 500, 'INTERNAL_ERROR');
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateLoanSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse('Invalid loan data', 400, 'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const loan = await updateLoan(id, parsed.data);
    if (!loan) {
      return errorResponse('Loan not found', 404, 'NOT_FOUND');
    }
    return successResponse(loan);
  } catch (error) {
    console.error(`PUT /api/loans/[id] error:`, error);
    return errorResponse('Failed to update loan', 500, 'INTERNAL_ERROR');
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Handle fix-remaining-amount action
    if (body.action === 'fix-remaining') {
      const result = await fixLoanRemainingAmount(id);
      return successResponse(result);
    }

    if (body.status) {
      await updateLoanStatus(id, body.status);
    } else if (body.action === 'archive') {
      await archiveLoan(id);
    }

    return successResponse({ success: true });
  } catch (error) {
    console.error(`PATCH /api/loans/[id] error:`, error);
    return errorResponse('Failed to update loan', 500, 'INTERNAL_ERROR');
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const loan = await getLoanWithPayments(id);
    if (!loan) {
      return errorResponse('Loan not found', 404, 'NOT_FOUND');
    }
    await deleteLoan(id);
    return successResponse({ success: true }, 200);
  } catch (error) {
    console.error(`DELETE /api/loans/[id] error:`, error);
    return errorResponse('Failed to delete loan', 500, 'INTERNAL_ERROR');
  }
}