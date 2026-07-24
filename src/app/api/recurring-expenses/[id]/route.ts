import { NextRequest } from 'next/server';
import { deleteRecurringExpense, getRecurringExpenseById, updateRecurringExpense } from '@/services/recurring-expense-service';
import { successResponse, errorResponse } from '@/lib/api-utils';
import { updateRecurringExpenseSchema } from '@/lib/validation';

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function GET(_: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params;
    const expense = await getRecurringExpenseById(id);
    if (!expense) return errorResponse('Recurring expense not found', 404, 'NOT_FOUND');
    return successResponse(expense);
  } catch (error) {
    console.error('GET /api/recurring-expenses/[id] error:', error);
    return errorResponse('Failed to fetch recurring expense', 500, 'INTERNAL_ERROR');
  }
}

export async function PUT(request: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateRecurringExpenseSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse('Invalid recurring expense data', 400, 'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const expense = await updateRecurringExpense(id, parsed.data);
    if (!expense) return errorResponse('Recurring expense not found', 404, 'NOT_FOUND');
    return successResponse(expense);
  } catch (error) {
    console.error('PUT /api/recurring-expenses/[id] error:', error);
    return errorResponse('Failed to update recurring expense', 500, 'INTERNAL_ERROR');
  }
}

export async function DELETE(_: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params;
    const expense = await deleteRecurringExpense(id);
    if (!expense) return errorResponse('Recurring expense not found', 404, 'NOT_FOUND');
    return successResponse({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/recurring-expenses/[id] error:', error);
    return errorResponse('Failed to delete recurring expense', 500, 'INTERNAL_ERROR');
  }
}