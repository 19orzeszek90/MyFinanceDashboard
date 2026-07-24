import { NextRequest } from 'next/server';
import { deleteHolding, getHoldingById, updateHolding } from '@/services/holdings-service';
import { successResponse, errorResponse } from '@/lib/api-utils';
import { z } from 'zod';

interface RouteProps {
  params: Promise<{ id: string; holdingId: string }>;
}

const updateHoldingSchema = z.object({
  name: z.string().max(255).optional(),
  quantity: z.number().positive().optional(),
  buyPrice: z.number().min(0).optional(),
});

export async function GET(_: NextRequest, { params }: RouteProps) {
  try {
    const { holdingId } = await params;
    const holding = await getHoldingById(holdingId);
    if (!holding) return errorResponse('Holding not found', 404, 'NOT_FOUND');
    return successResponse(holding);
  } catch (error) {
    console.error('GET /api/savings/[id]/holdings/[holdingId] error:', error);
    return errorResponse('Failed to fetch holding', 500, 'INTERNAL_ERROR');
  }
}

export async function PUT(request: NextRequest, { params }: RouteProps) {
  try {
    const { holdingId } = await params;
    const body = await request.json();
    const parsed = updateHoldingSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse('Invalid holding data', 400, 'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const holding = await updateHolding(holdingId, {
      name: parsed.data.name,
      quantity: parsed.data.quantity !== undefined ? String(parsed.data.quantity) : undefined,
      buyPrice: parsed.data.buyPrice !== undefined ? String(parsed.data.buyPrice) : undefined,
    });

    if (!holding) return errorResponse('Holding not found', 404, 'NOT_FOUND');
    return successResponse(holding);
  } catch (error) {
    console.error('PUT /api/savings/[id]/holdings/[holdingId] error:', error);
    return errorResponse('Failed to update holding', 500, 'INTERNAL_ERROR');
  }
}

export async function DELETE(_: NextRequest, { params }: RouteProps) {
  try {
    const { holdingId } = await params;
    const deleted = await deleteHolding(holdingId);
    if (!deleted) return errorResponse('Holding not found', 404, 'NOT_FOUND');
    return successResponse({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/savings/[id]/holdings/[holdingId] error:', error);
    return errorResponse('Failed to delete holding', 500, 'INTERNAL_ERROR');
  }
}