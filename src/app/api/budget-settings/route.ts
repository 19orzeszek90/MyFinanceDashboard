import { NextRequest } from 'next/server';
import { budgetSettingsSchema } from '@/lib/validation';
import { errorResponse, successResponse } from '@/lib/api-utils';
import { getBudgetSettings, toBudgetSettingsDto, updateBudgetSettings } from '@/services/budget-settings-service';

export async function GET(_request: NextRequest) {
  try {
    const settings = await getBudgetSettings();
    return successResponse(toBudgetSettingsDto(settings));
  } catch (error) {
    console.error('GET /api/budget-settings error:', error);
    return errorResponse('Failed to fetch budget settings', 500, 'INTERNAL_ERROR');
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = budgetSettingsSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(
        'Invalid budget settings data',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors as Record<string, string[]>
      );
    }

    const updated = await updateBudgetSettings(parsed.data);
    return successResponse(toBudgetSettingsDto(updated));
  } catch (error) {
    console.error('PUT /api/budget-settings error:', error);
    return errorResponse('Failed to update budget settings', 500, 'INTERNAL_ERROR');
  }
}