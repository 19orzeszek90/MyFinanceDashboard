'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const SAMPLE_TICKERS = [
  { ticker: 'EUNL.DE', name: 'Core MSCI World' },
  { ticker: 'SXR8.DE', name: 'Core S&P 500' },
  { ticker: 'EIMI.UK', name: 'Core MSCI EM IMI' },
  { ticker: 'ETFBW20TR.PL', name: 'WIG20TR' },
  { ticker: 'MEUD.FR', name: 'Core STOXX Europe 600' },
  { ticker: 'IBTA.UK', name: 'US Treasury Bond 1-3Y' },
];

interface SavingsHoldingModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { ticker: string; name: string; quantity: number; buyPrice: number }) => Promise<void>;
  isSubmitting?: boolean;
  initialData?: {
    ticker: string;
    name: string | null;
    quantity: string;
    avgPrice: string | null;
  } | null;
}

export function SavingsHoldingModal({ open, onClose, onSubmit, isSubmitting = false, initialData }: SavingsHoldingModalProps) {
  const t = useTranslations('savings');
  const tc = useTranslations('common');

  const [search, setSearch] = useState('');
  const [ticker, setTicker] = useState('');
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [resolvedCurrency, setResolvedCurrency] = useState('');

  const handleLookup = async () => {
    const q = search.trim() || ticker.trim();
    if (!q) return;
    setLookupLoading(true);
    try {
      const res = await fetch('/api/market/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      if (!res.ok) throw new Error('Not found');
      const json = await res.json();
      const quote = json.data;
      setTicker(quote.symbol);
      setName(quote.name);
      setBuyPrice(quote.pricePLN.toString());
      setResolvedCurrency(quote.currency);
      toast.success(`${quote.name} (${quote.currency})`);
    } catch (err) {
      toast.error(tc('error'), { description: err instanceof Error ? err.message : tc('unknown') });
    } finally {
      setLookupLoading(false);
    }
  };

  const isEdit = !!initialData;

  useEffect(() => {
    if (!open) return;
    if (initialData) {
      setTicker(initialData.ticker);
      setName(initialData.name || '');
      setQuantity(parseFloat(initialData.quantity).toString());
      setBuyPrice(initialData.avgPrice ? parseFloat(initialData.avgPrice).toString() : '');
    } else {
      setSearch(''); setTicker(''); setName(''); setQuantity(''); setBuyPrice('');
    }
  }, [open, initialData]);

  const filtered = SAMPLE_TICKERS.filter(
    (s) => s.ticker.toLowerCase().includes(search.toLowerCase()) || s.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(quantity);
    const price = parseFloat(buyPrice);
    if (!ticker.trim() || isNaN(qty) || qty <= 0) return;
    
    // Always pass currency (defaults to 'PLN' if not set, but should come from lookup)
    const currencyToSend = resolvedCurrency || 'PLN';
    
    await onSubmit({ 
      ticker: ticker.trim(), 
      name: name.trim(), 
      quantity: qty, 
      buyPrice: isNaN(price) ? 0 : price,
      currency: currencyToSend
    });
  };

  const inputBase = 'h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground transition-colors focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring border-input';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/50" onClick={!isSubmitting ? onClose : undefined} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="relative z-10 w-full max-w-md rounded-lg border bg-card p-6 shadow-lg max-h-[90vh] overflow-y-auto"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">{isEdit ? t('editInstrument') : t('addInstrument')}</h2>
              <button onClick={onClose} disabled={isSubmitting} className="rounded-lg p-1.5 transition-colors hover:bg-muted text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isEdit && (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{t('searchInstrument')}</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      value={search}
                      onChange={(e) => { setSearch(e.target.value); setShowDropdown(true); }}
                      onFocus={() => setShowDropdown(true)}
                      onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                      placeholder="EUNL.DE, IE00B4L5Y983 (ISIN), Core MSCI World..."
                      className={cn(inputBase, 'pl-9')}
                    />
                    {showDropdown && filtered.length > 0 && (
                      <div className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-lg border border-input bg-card shadow-lg">
                        {filtered.map((s) => (
                          <div
                            key={s.ticker}
                            onMouseDown={(e) => { e.preventDefault(); setSearch(s.ticker); setTicker(s.ticker); setName(s.name); setShowDropdown(false); }}
                            className="flex cursor-pointer items-center justify-between px-3 py-2 text-sm text-foreground hover:bg-accent"
                          >
                            <span className="font-medium">{s.ticker}</span>
                            <span className="text-muted-foreground">{s.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleLookup}
                    disabled={lookupLoading || (!search.trim() && !ticker.trim())}
                    className="mt-2 flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                  >
                    {lookupLoading ? tc('loading') : t('lookup')}
                  </button>
                </div>
              )}

              {!isEdit && (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{t('ticker')}</label>
                  <input value={ticker} onChange={(e) => setTicker(e.target.value)} className={inputBase} />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{t('holdingName')}</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className={inputBase} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{t('quantity')}</label>
                  <input type="number" step="0.0001" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="1.1337" className={inputBase} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{t('buyPrice')}
                    {resolvedCurrency && resolvedCurrency !== 'PLN' ? ` (${resolvedCurrency}—native)` : ''}
                  </label>
                  <input type="number" step="0.01" min="0" value={buyPrice} onChange={(e) => setBuyPrice(e.target.value)} placeholder="89.45" className={inputBase} />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={onClose} disabled={isSubmitting} className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50">{tc('cancel')}</button>
                <button type="submit" disabled={isSubmitting || !ticker.trim()} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50">
                  {isSubmitting ? tc('loading') : tc('save')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}