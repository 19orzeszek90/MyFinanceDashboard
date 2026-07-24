import { NextRequest } from 'next/server';
import { listSavingsGoals, createSavingsGoal, updateSavingsGoal, deleteSavingsGoal } from '@/services/savings-goals-service';
import { createSavingsGoalSchema, updateSavingsGoalSchema } from '@/lib/validation-savings-goals';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function GET() {
  try {
    const goals = await listSavingsGoals();
    return successResponse(goals);
  } catch (error) {
    console.error('GET /api/savings-goals error:', error);
    return errorResponse('Failed to fetch savings goals', 500, 'INTERNAL_ERROR');
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSavingsGoalSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse('Validation failed', 400, 'VALIDATION_ERROR', parsed.error.flatten().fieldErrors);
    }
    const goal = await createSavingsGoal(parsed.data);
    return successResponse(goal, 201);
  } catch (error) {
    console.error('POST /api/savings-goals error:', error);
    return errorResponse('Failed to create savings goal', 500, 'INTERNAL_ERROR');
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...rest } = body;
    if (!id) return errorResponse('Missing goal id', 400, 'VALIDATION_ERROR');
    const parsed = updateSavingsGoalSchema.safeParse(rest);
    if (!parsed.success) {
      return errorResponse('Validation failed', 400, 'VALIDATION_ERROR', parsed.error.flatten().fieldErrors);
    }
    const goal = await updateSavingsGoal(id, parsed.data);
    return successResponse(goal);
  } catch (error) {
    console.error('PUT /api/savings-goals error:', error);
    return errorResponse('Failed to update savings goal', 500, 'INTERNAL_ERROR');
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return errorResponse('Missing goal id', 400, 'VALIDATION_ERROR');
    await deleteSavingsGoal(id);
    return successResponse({ id });
  } catch (error) {
    console.error('DELETE /api/savings-goals error:', error);
    return errorResponse('Failed to delete savings goal', 500, 'INTERNAL_ERROR');
  }
}
