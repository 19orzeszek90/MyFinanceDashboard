import { db } from '@/db';
import { savingsAccounts, savingsHoldings } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import { fetchAssetQuote } from './market-price-service';

async function syncAccountValue(accountId: string) {
  const [agg] = await db.select({
    totalValue: sql<string>`coalesce(sum(cast(${savingsHoldings.quantity} as decimal(15,4)) * coalesce(cast(${savingsHoldings.avgPrice} as decimal(12,4)), 0)), '0')`,
  })
    .from(savingsHoldings)
    .where(eq(savingsHoldings.accountId, accountId));

  const val = parseFloat(agg.totalValue);
  if (val > 0) {
    await db.update(savingsAccounts)
      .set({ currentValue: String(val), originalValue: String(val) })
      .where(eq(savingsAccounts.id, accountId));
  }
}

export async function getHoldingsByAccount(accountId: string) {
  return db.select()
    .from(savingsHoldings)
    .where(eq(savingsHoldings.accountId, accountId))
    .orderBy(savingsHoldings.ticker);
}

export async function getHoldingById(id: string) {
  const [h] = await db.select().from(savingsHoldings).where(eq(savingsHoldings.id, id));
  return h ?? null;
}

export async function createHolding(data: {
  accountId: string;
  ticker: string;
  name?: string;
  quantity: string;
  buyPrice?: string;
  currency?: string;
}) {
  const [h] = await db.insert(savingsHoldings)
    .values({
      accountId: data.accountId,
      ticker: data.ticker.toUpperCase(),
      name: data.name ?? null,
      quantity: data.quantity,
      avgPrice: data.buyPrice ?? null,
      currency: data.currency ?? 'PLN',
    })
    .returning();
  await syncAccountValue(data.accountId);
  return h;
}

export async function deleteHolding(id: string) {
  const [h] = await db.delete(savingsHoldings).where(eq(savingsHoldings.id, id)).returning();
  if (h) await syncAccountValue(h.accountId);
  return h ?? null;
}

export async function refreshHoldingPrice(id: string): Promise<{ holding: SavingsHolding; quote: AssetQuote } | null> {
  const holding = await getHoldingById(id);
  if (!holding) return null;

  const quote = await fetchAssetQuote(holding.ticker);

  const [updated] = await db.update(savingsHoldings)
    .set({
      avgPrice: String(quote.pricePLN),
      currency: quote.currency,
      name: holding.name || quote.name,
    })
    .where(eq(savingsHoldings.id, id))
    .returning();

  await syncAccountValue(holding.accountId);
  return { holding: updated, quote };
}

export async function refreshAllHoldings(accountId: string): Promise<number> {
  const holdings = await getHoldingsByAccount(accountId);
  let refreshed = 0;
  for (const h of holdings) {
    try {
      await refreshHoldingPrice(h.id);
      refreshed++;
    } catch (e) {
      console.error(`Failed to refresh ${h.ticker}:`, e);
    }
  }
  return refreshed;
}