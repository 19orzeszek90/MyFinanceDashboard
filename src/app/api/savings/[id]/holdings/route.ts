import { NextRequest } from 'next/server';
import { getHoldingsByAccount, createHolding } from '@/services/holdings-service';
import { fetchAssetPrice } from '@/services/market-price-service';
import { successResponse, errorResponse } from '@/lib/api-utils';
import { z } from 'zod';

interface RouteProps {
  params: Promise<{ id: string }>;
}

const createHoldingSchema = z.object({
  ticker: z.string().min(1).max(20),
  name: z.string().max(255).optional(),
  quantity: z.number().positive(),
  buyPrice: z.number().min(0).optional(),
  currency: z.string().length(3).default('PLN'),
});

export async function GET(_: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params;
    const holdings = await getHoldingsByAccount(id);

    // Attach mock price + total value to each holding
    const enriched = await Promise.all(
      holdings.map(async (h) => {
        const price = await fetchAssetPrice(h.ticker);
        const qty = parseFloat(h.quantity);
        return {
          ...h,
          currentPrice: price,
          totalValue: parseFloat((qty * price).toFixed(2)),
        };
      })
    );

    return successResponse(enriched);
  } catch (error) {
    console.error('GET /api/savings/[id]/holdings error:', error);
    return errorResponse('Failed to fetch holdings', 500, 'INTERNAL_ERROR');
  }
}

export async function POST(request: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = createHoldingSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse('Invalid holding data', 400, 'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const holding = await createHolding({
      accountId: id,
      ticker: parsed.data.ticker,
      name: parsed.data.name,
      quantity: String(parsed.data.quantity),
      buyPrice: parsed.data.buyPrice !== undefined ? String(parsed.data.buyPrice) : undefined,
      currency: parsed.data.currency,
    });

    const price = await fetchAssetPrice(holding.ticker);
    const qty = parseFloat(holding.quantity);

    return successResponse({
      ...holding,
      currentPrice: price,
      totalValue: parseFloat((qty * price).toFixed(2)),
    }, 201);
  } catch (error) {
    console.error('POST /api/savings/[id]/holdings error:', error);
    return errorResponse('Failed to create holding', 500, 'INTERNAL_ERROR');
  }
}