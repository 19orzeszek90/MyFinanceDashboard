import { NextRequest } from 'next/server';
import { getDashboardStats } from '@/services/stats-service';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function GET(_request: NextRequest) {
  try {
    const stats = await getDashboardStats();
    return successResponse(stats);
  } catch (error) {
    console.error('GET /api/stats error:', error);
    return errorResponse('Failed to fetch dashboard stats', 500, 'INTERNAL_ERROR');
  }
}