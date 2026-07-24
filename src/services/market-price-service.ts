// Real market data service using Yahoo Finance + NBP exchange rates.
// - Recognizes ticker or ISIN (ISIN resolved via Yahoo search → ticker)
// - Returns price, currency, and instrument name
// - Converts non-PLN values to PLN using NBP mid rates
//
// No API key required for either source.

export interface AssetQuote {
  symbol: string;        // resolved ticker (e.g. EIMI.L)
  name: string;          // long name from Yahoo
  price: number;         // price in the asset's native currency
  currency: string;      // native currency (USD, EUR, GBP, ...)
  pricePLN: number;      // price converted to PLN
}

const YAHOO_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
};

const NBP_RATES_URL = 'https://api.nbp.pl/api/exchangerates/tables/A/?format=json';

// ISIN pattern: 2 letters + 10 alphanumeric
const ISIN_RE = /^[A-Z]{2}[A-Z0-9]{10}$/;

let nbpRatesCache: { rates: Record<string, number>; fetchedAt: number } | null = null;

async function getNbpRates(): Promise<Record<string, number>> {
  const now = Date.now();
  if (nbpRatesCache && now - nbpRatesCache.fetchedAt < 1000 * 60 * 60) {
    return nbpRatesCache.rates;
  }
  const res = await fetch(NBP_RATES_URL, { cache: 'no-store' });
  if (!res.ok) throw new Error(`NBP rates failed: ${res.status}`);
  const data = await res.json();
  const rates: Record<string, number> = {};
  for (const r of data[0].rates) {
    rates[r.code] = r.mid;
  }
  nbpRatesCache = { rates, fetchedAt: now };
  return rates;
}

function toPLN(amount: number, currency: string, rates: Record<string, number>): number {
  if (!currency || currency.toUpperCase() === 'PLN') return amount;
  const rate = rates[currency.toUpperCase()];
  if (!rate) {
    // unknown currency — return as-is, caller should surface a warning
    return amount;
  }
  return amount * rate;
}

// Common ticker corrections for Yahoo Finance
const TICKER_FIXES: Record<string, string> = {
  'EIMI.UK': 'EIMI.L',
  'ETFBW20TR.PL': 'WIG20TR.PL',
};

async function resolveSymbol(query: string): Promise<string> {
  const q = query.trim().toUpperCase();
  
  // Apply ticker fixes first
  const fixedTicker = TICKER_FIXES[q] || q;
  
  if (ISIN_RE.test(q)) {
    const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}`;
    const res = await fetch(url, { headers: YAHOO_HEADERS, cache: 'no-store' });
    if (!res.ok) throw new Error(`Yahoo search failed: ${res.status}`);
    const data = await res.json();
    const quotes = data.quotes || [];
    if (quotes.length > 0 && quotes[0].symbol) {
      return quotes[0].symbol;
    }
    throw new Error(`No ticker found for ISIN ${q}`);
  }
  return fixedTicker;
}

export async function fetchAssetQuote(rawQuery: string): Promise<AssetQuote> {
  const symbol = await resolveSymbol(rawQuery);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol,
  )}?interval=1d&range=1d`;
  let res: Response;
  
  // Use AbortController for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  
  try {
    res = await fetch(url, { headers: YAHOO_HEADERS, cache: 'no-store', signal: controller.signal });
    clearTimeout(timeoutId);
  } catch (fetchError) {
    console.log('Yahoo API failed for', symbol, ':', fetchError instanceof Error ? fetchError.message : 'unknown');
    
    // Try Alpha Vantage (backup)
    try {
      const altController = new AbortController();
      const altTimeoutId = setTimeout(() => altController.abort(), 10000);
      
      const apiKey = 'demo';
      const altUrl = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(symbol)}&apikey=${apiKey}`;
      
      const altRes = await fetch(altUrl, { headers: YAHOO_HEADERS, cache: 'no-store', signal: altController.signal });
      clearTimeout(altTimeoutId);
      
      if (!altRes.ok) {
        throw new Error(`Alpha Vantage failed: ${altRes.status}`);
      }
      
      const altData = await altRes.json();
      
      if (altData['Note']) {
        throw new Error('Rate limit reached');
      }
      
      const quote = altData['Global Quote'];
      if (!quote || !quote['05. price']) {
        throw new Error('No price data');
      }
      
      const altPrice = parseFloat(quote['05. price']);
      const altCurrency = 'USD';
      const altName = quote['02. name'] || symbol;

      const altRates = await getNbpRates();
      const altPricePLN = Number(toPLN(altPrice, altCurrency, altRates).toFixed(2));

      return {
        symbol,
        name: altName,
        price: Number(altPrice.toFixed(2)),
        currency: altCurrency,
        pricePLN: altPricePLN,
      };
    } catch (avError) {
      console.log('Alpha Vantage also failed:', avError instanceof Error ? avError.message : 'unknown');
      throw new Error('Network unavailable: External market data APIs (Yahoo, Alpha Vantage) blocked from container. Please run app outside Docker or use host network mode.');
    }
  }
  
  if (!res.ok) {
    throw new Error(`Yahoo chart failed: ${res.status}`);
  }
  const data = await res.json();
  const result = data?.chart?.result?.[0];
  if (!result) {
    throw new Error(`No data for ${symbol}`);
  }
  const meta = result.meta;
  const price = meta.regularMarketPrice;
  const currency = meta.currency || 'USD';
  const name = meta.longName || meta.shortName || symbol;

  const rates = await getNbpRates();
  const pricePLN = Number(toPLN(price, currency, rates).toFixed(2));

  return {
    symbol,
    name,
    price: Number(price.toFixed(2)),
    currency,
    pricePLN,
  };
}

// Backwards-compatible helper used by existing code: returns just the PLN price.
export async function fetchAssetPrice(ticker: string): Promise<number> {
  const quote = await fetchAssetQuote(ticker);
  return quote.pricePLN;
}
