import { NextRequest } from 'next/server';
import { deleteSavingsAccount, getSavingsAccountById, updateSavingsAccount } from '@/services/savings-service';
import { successResponse, errorResponse } from '@/lib/api-utils';
import { updateSavingsAccountSchema } from '@/lib/validation';

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function GET(_: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params;
    const account = await getSavingsAccountById(id);
    if (!account) return errorResponse('Savings account not found', 404, 'NOT_FOUND');
    return successResponse(account);
  } catch (error) {
    console.error('GET /api/savings/[id] error:', error);
    return errorResponse('Failed to fetch savings account', 500, 'INTERNAL_ERROR');
  }
}

export async function PUT(request: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateSavingsAccountSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse('Invalid savings account data', 400, 'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const account = await updateSavingsAccount(id, parsed.data);
    if (!account) return errorResponse('Savings account not found', 404, 'NOT_FOUND');
    return successResponse(account);
  } catch (error) {
    console.error('PUT /api/savings/[id] error:', error);
    return errorResponse('Failed to update savings account', 500, 'INTERNAL_ERROR');
  }
}

export async function DELETE(_: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params;
    const account = await deleteSavingsAccount(id);
    if (!account) return errorResponse('Savings account not found', 404, 'NOT_FOUND');
    return successResponse({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/savings/[id] error:', error);
    return errorResponse('Failed to delete savings account', 500, 'INTERNAL_ERROR');
  }
}