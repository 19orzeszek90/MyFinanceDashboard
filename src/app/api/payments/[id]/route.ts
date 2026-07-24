import { NextRequest } from 'next/server';
import { getPaymentById, updatePayment, deletePayment } from '@/services/payment-service';
import { updatePaymentSchema } from '@/lib/validation';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const payment = await getPaymentById(id);
    if (!payment) {
      return errorResponse('Payment not found', 404, 'NOT_FOUND');
    }
    return successResponse(payment);
  } catch (error) {
    console.error(`GET /api/payments/[id] error:`, error);
    return errorResponse('Failed to fetch payment', 500, 'INTERNAL_ERROR');
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updatePaymentSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse('Invalid payment data', 400, 'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const payment = await updatePayment(id, parsed.data);
    if (!payment) {
      return errorResponse('Payment not found', 404, 'NOT_FOUND');
    }
    return successResponse(payment);
  } catch (error) {
    console.error(`PUT /api/payments/[id] error:`, error);
    return errorResponse('Failed to update payment', 500, 'INTERNAL_ERROR');
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deletePayment(id);
    return successResponse({ success: true }, 200);
  } catch (error) {
    console.error(`DELETE /api/payments/[id] error:`, error);
    return errorResponse('Failed to delete payment', 500, 'INTERNAL_ERROR');
  }
}