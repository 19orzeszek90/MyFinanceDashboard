import { NextRequest } from 'next/server';
import { fetchAssetQuote } from '@/services/market-price-service';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const query = body?.query || body?.ticker;
    if (!query || typeof query !== 'string') {
      return errorResponse('Missing query', 400, 'VALIDATION_ERROR');
    }
    const quote = await fetchAssetQuote(query);
    return successResponse(quote);
  } catch (error) {
    console.error('POST /api/market/quote error:', error);
    return errorResponse(error instanceof Error ? error.message : 'Failed to fetch quote', 500, 'INTERNAL_ERROR');
  }
}
