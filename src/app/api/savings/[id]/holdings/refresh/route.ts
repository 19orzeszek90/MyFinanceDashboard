import { NextRequest } from 'next/server';
import { refreshAllHoldings, getHoldingsByAccount } from '@/services/holdings-service';
import { successResponse, errorResponse } from '@/lib/api-utils';

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function POST(_: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params;
    const refreshed = await refreshAllHoldings(id);
    const holdings = await getHoldingsByAccount(id);
    return successResponse({ refreshed, holdings });
  } catch (error) {
    console.error('POST /api/savings/[id]/holdings/refresh error:', error);
    return errorResponse('Failed to refresh holdings', 500, 'INTERNAL_ERROR');
  }
}
