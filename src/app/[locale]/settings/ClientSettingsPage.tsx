'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useLocale } from 'next-intl';
import { Sun, Moon, Monitor, Globe, CreditCard, Download, Upload, Trash2, PiggyBank } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { SUPPORTED_CURRENCIES, DEFAULT_CURRENCY } from '@/lib/constants';
import { PageHeader } from '@/components/shared/PageHeader';
import { LocaleSwitcher } from '@/components/shared/LocaleSwitcher';
import type { BudgetSettings } from '@/types/budget-settings';

type BudgetInputValues = {
  monthlyNetIncome: string;
  secondaryIncome: string;
  irregularIncomeBuffer: string;
  availableFunds: string;
  salaryDay: string;
};

const budgetAmountPattern = /^\d*([.,]\d*)?$/;

function formatBudgetAmount(value: number) {
  return value === 0 ? '' : String(value);
}

function parseBudgetAmount(value: string) {
  if (value === '' || value === '.' || value === ',') return 0;
  return Number(value.replace(',', '.'));
}

export function ClientSettingsPage() {
  const t = useTranslations('settings');
  const tc = useTranslations('common');
  const { theme, setTheme } = useTheme();
  const locale = useLocale();

  const [selectedCurrency, setSelectedCurrency] = useState(DEFAULT_CURRENCY);
  const [budgetSettings, setBudgetSettings] = useState<BudgetSettings>({
    monthlyNetIncome: 0,
    secondaryIncome: 0,
    irregularIncomeBuffer: 0,
    availableFunds: 0,
    salaryDay: 1,
    currency: DEFAULT_CURRENCY,
  });
  const [budgetInputs, setBudgetInputs] = useState<BudgetInputValues>({
    monthlyNetIncome: '',
    secondaryIncome: '',
    irregularIncomeBuffer: '',
    availableFunds: '',
    salaryDay: '1',
  });
  const [savingBudget, setSavingBudget] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function fetchBudgetSettings() {
      try {
        const res = await fetch('/api/budget-settings');
        if (!res.ok) return;
        const json = await res.json();
        const nextSettings = json.data as BudgetSettings;
        setBudgetSettings(nextSettings);
        setBudgetInputs({
          monthlyNetIncome: formatBudgetAmount(nextSettings.monthlyNetIncome),
          secondaryIncome: formatBudgetAmount(nextSettings.secondaryIncome),
          irregularIncomeBuffer: formatBudgetAmount(nextSettings.irregularIncomeBuffer),
          availableFunds: formatBudgetAmount(nextSettings.availableFunds),
          salaryDay: String(nextSettings.salaryDay),
        });
      } catch {
        // Keep defaults if settings are unavailable.
      }
    }

    fetchBudgetSettings();
  }, []);

  // Theme options
  const themeOptions = [
    { value: 'light', label: t('light'), icon: Sun },
    { value: 'dark', label: t('dark'), icon: Moon },
    { value: 'system', label: t('system'), icon: Monitor },
  ] as const;

  const handleExportJSON = useCallback(async () => {
    setExporting(true);
    try {
      const [loansRes, paymentsRes, recurringExpensesRes, budgetSettingsRes, obligationDocumentsRes] = await Promise.all([
        fetch('/api/loans?limit=100'),
        fetch('/api/payments?limit=100'),
        fetch('/api/recurring-expenses?limit=100'),
        fetch('/api/budget-settings'),
        fetch('/api/obligation-documents/export'),
      ]);
      if (!loansRes.ok) throw new Error('Failed to fetch loans');
      if (!paymentsRes.ok) throw new Error('Failed to fetch payments');
      if (!recurringExpensesRes.ok) throw new Error('Failed to fetch recurring expenses');
      if (!budgetSettingsRes.ok) throw new Error('Failed to fetch budget settings');
      if (!obligationDocumentsRes.ok) throw new Error('Failed to fetch obligation documents');
      const loans = await loansRes.json();
      const payments = await paymentsRes.json();
      const recurringExpenses = await recurringExpensesRes.json();
      const budgetSettings = await budgetSettingsRes.json();
      const obligationDocuments = await obligationDocumentsRes.json();

      const exportData = {
        exportedAt: new Date().toISOString(),
        loans: loans.data,
        payments: payments.data,
        recurringExpenses: recurringExpenses.data,
        budgetSettings: budgetSettings.data,
        obligationDocuments: obligationDocuments.data,
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-finance-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(t('exportJSON'));
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setExporting(false);
    }
  }, [t, tc]);

  const handleExportCSV = useCallback(async () => {
    setExporting(true);
    try {
      const [loansRes, paymentsRes, recurringExpensesRes, budgetSettingsRes] = await Promise.all([
        fetch('/api/loans?limit=100'),
        fetch('/api/payments?limit=100'),
        fetch('/api/recurring-expenses?limit=100'),
        fetch('/api/budget-settings'),
      ]);
      if (!loansRes.ok) throw new Error('Failed to fetch loans');
      if (!paymentsRes.ok) throw new Error('Failed to fetch payments');
      if (!recurringExpensesRes.ok) throw new Error('Failed to fetch recurring expenses');
      if (!budgetSettingsRes.ok) throw new Error('Failed to fetch budget settings');
      const loansJson = await loansRes.json();
      const paymentsJson = await paymentsRes.json();
      const recurringExpensesJson = await recurringExpensesRes.json();
      const budgetSettingsJson = await budgetSettingsRes.json();

      const loans = loansJson.data as any[] | undefined;
      const payments = paymentsJson.data as any[] | undefined;
      const recurringExpenses = recurringExpensesJson.data as any[] | undefined;
      const budgetSettings = budgetSettingsJson.data as Record<string, unknown> | undefined;

      if (!loans || !payments || !recurringExpenses || !budgetSettings) {
        throw new Error('Failed to parse export data');
      }

      // Build CSV
      const escapeCSV = (val: unknown) => {
        const s = String(val ?? '');
        if (s.includes(',') || s.includes('"') || s.includes('\n')) {
          return `"${s.replace(/"/g, '""')}"`;
        }
        return s;
      };

      const loanHeaders = ['id', 'name', 'bank', 'totalAmount', 'remainingAmount', 'monthlyPayment', 'status', 'currency'];
      const loanRows = loans.map((l: any) => loanHeaders.map((h) => escapeCSV(l[h])).join(','));
      const loanCSV = [loanHeaders.join(','), ...loanRows].join('\n');

      const paymentHeaders = ['id', 'loanId', 'installmentNumber', 'dueDate', 'paidDate', 'amount', 'status'];
      const paymentRows = payments.map((p: any) => paymentHeaders.map((h) => escapeCSV(p[h])).join(','));
      const paymentCSV = [paymentHeaders.join(','), ...paymentRows].join('\n');

      const recurringExpenseHeaders = ['id', 'name', 'vendor', 'accountNumber', 'amount', 'currency', 'dueDay', 'status', 'category', 'budgetBucket', 'isAutopay'];
      const recurringExpenseRows = recurringExpenses.map((expense: any) => recurringExpenseHeaders.map((header) => escapeCSV(expense[header])).join(','));
      const recurringExpenseCSV = [recurringExpenseHeaders.join(','), ...recurringExpenseRows].join('\n');

      const budgetSettingsHeaders = ['monthlyNetIncome', 'secondaryIncome', 'irregularIncomeBuffer', 'availableFunds', 'salaryDay', 'currency'];
      const budgetSettingsRow = budgetSettingsHeaders.map((header) => escapeCSV(budgetSettings[header])).join(',');
      const budgetSettingsCSV = [budgetSettingsHeaders.join(','), budgetSettingsRow].join('\n');

      const fullCSV = `# Loans\n${loanCSV}\n\n# Payments\n${paymentCSV}\n\n# Recurring Expenses\n${recurringExpenseCSV}\n\n# Budget Settings\n${budgetSettingsCSV}`;

      const blob = new Blob([fullCSV], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-finance-export-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(t('exportCSV'));
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setExporting(false);
    }
  }, [t, tc]);

  const settingCardClass = 'rounded-xl border bg-card p-5';

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={t('title')} />

      <div className="space-y-6">
        {/* Appearance */}
        <div className={settingCardClass}>
          <div className="flex items-center gap-2 mb-4">
            <Sun className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">{t('appearance')}</h2>
          </div>

          {/* Theme */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">{t('theme')}</label>
            <div className="flex gap-2">
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const isActive = theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setTheme(opt.value)}
                    className={cn(
                      'flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all',
                      isActive
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-input bg-background text-muted-foreground hover:text-foreground hover:border-primary/30'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language */}
          <div className="mt-4 space-y-2">
            <label className="text-sm font-medium text-foreground">{t('language')}</label>
            <div className="flex items-center gap-2 rounded-lg border border-input bg-background px-3 py-2.5">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-foreground capitalize">{locale === 'pl' ? 'Polski' : 'English'}</span>
              <span className="ml-auto">
                <LocaleSwitcher />
              </span>
            </div>
          </div>
        </div>

        {/* Currency */}
        <div className={settingCardClass}>
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">{t('currency')}</h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">{t('currency')}</label>
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
            >
              {SUPPORTED_CURRENCIES.map((curr) => (
                <option key={curr} value={curr}>
                  {curr} — {new Intl.DisplayNames([locale], { type: 'currency' }).of(curr) || curr}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">
              {t('currencyNote', { fallback: 'Default currency for new loans' })}
            </p>
          </div>
        </div>

        {/* Budget Planning */}
        <div className={settingCardClass}>
          <div className="flex items-center gap-2 mb-4">
            <PiggyBank className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">{t('budgetPlanning')}</h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">{t('monthlyNetIncome')}</label>
              <input
                type="text"
                inputMode="decimal"
                value={budgetInputs.monthlyNetIncome}
                onChange={(e) => {
                  const val = e.target.value;
                  if (budgetAmountPattern.test(val)) {
                    setBudgetInputs((prev) => ({ ...prev, monthlyNetIncome: val }));
                    setBudgetSettings((prev) => ({ ...prev, monthlyNetIncome: parseBudgetAmount(val) }));
                  }
                }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">{t('secondaryIncome')}</label>
              <input
                type="text"
                inputMode="decimal"
                value={budgetInputs.secondaryIncome}
                onChange={(e) => {
                  const val = e.target.value;
                  if (budgetAmountPattern.test(val)) {
                    setBudgetInputs((prev) => ({ ...prev, secondaryIncome: val }));
                    setBudgetSettings((prev) => ({ ...prev, secondaryIncome: parseBudgetAmount(val) }));
                  }
                }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-foreground">{t('availableFunds')}</label>
              <input
                type="text"
                inputMode="decimal"
                value={budgetInputs.availableFunds}
                onChange={(e) => {
                  const val = e.target.value;
                  if (budgetAmountPattern.test(val)) {
                    setBudgetInputs((prev) => ({ ...prev, availableFunds: val }));
                    setBudgetSettings((prev) => ({ ...prev, availableFunds: parseBudgetAmount(val) }));
                  }
                }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-foreground">{t('irregularIncomeBuffer')}</label>
              <input
                type="text"
                inputMode="decimal"
                value={budgetInputs.irregularIncomeBuffer}
                onChange={(e) => {
                  const val = e.target.value;
                  if (budgetAmountPattern.test(val)) {
                    setBudgetInputs((prev) => ({ ...prev, irregularIncomeBuffer: val }));
                    setBudgetSettings((prev) => ({ ...prev, irregularIncomeBuffer: parseBudgetAmount(val) }));
                  }
                }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-foreground">{t('salaryDay')}</label>
              <input
                type="text"
                inputMode="numeric"
                value={budgetInputs.salaryDay}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '' || /^\d*$/.test(val)) {
                    setBudgetInputs((prev) => ({ ...prev, salaryDay: val }));
                    const num = val === '' ? 1 : Math.max(1, Math.min(31, Number(val)));
                    setBudgetSettings((prev) => ({ ...prev, salaryDay: num }));
                  }
                }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">{t('budgetRuleHint')}</p>
            <button
              onClick={async () => {
                setSavingBudget(true);
                try {
                  const res = await fetch('/api/budget-settings', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(budgetSettings),
                  });
                  if (!res.ok) throw new Error((await res.json()).error?.message || 'Failed to save budget settings');
                  toast.success(tc('success'));
                } catch (err) {
                  toast.error(tc('error'), {
                    description: err instanceof Error ? err.message : tc('unknown'),
                  });
                } finally {
                  setSavingBudget(false);
                }
              }}
              disabled={savingBudget}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              {savingBudget ? tc('loading') : tc('save')}
            </button>
          </div>
        </div>

        {/* Export */}
        <div className={settingCardClass}>
          <div className="flex items-center gap-2 mb-4">
            <Download className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">{t('exportData')}</h2>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleExportJSON}
              disabled={exporting}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              {t('exportJSON')}
            </button>
            <button
              onClick={handleExportCSV}
              disabled={exporting}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              {t('exportCSV')}
            </button>
          </div>
        </div>

        {/* Import */}
        <div className={settingCardClass}>
          <div className="flex items-center gap-2 mb-4">
            <Upload className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">{t('importData')}</h2>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {t('importJSON')}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setImporting(true);
                try {
                  const text = await file.text();
                  const data = JSON.parse(text);
                  const res = await fetch('/api/import', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                  });
                  if (!res.ok) throw new Error((await res.json()).error?.message || 'Import failed');
                  const result = await res.json();
                  toast.success(
                    `${result.data.loansImported} loans, ${result.data.paymentsImported} payments, ${result.data.obligationDocumentsImported || 0} docs imported`
                  );
                } catch (err) {
                  toast.error(tc('error'), {
                    description: err instanceof Error ? err.message : 'Invalid file format',
                  });
                } finally {
                  setImporting(false);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }
              }}
            />
          </div>
        </div>

        {/* Clear Database */}
        <div className={settingCardClass}>
          <div className="flex items-center gap-2 mb-4">
            <Trash2 className="h-5 w-5 text-destructive" />
            <h2 className="text-base font-semibold text-foreground">{t('clearData')}</h2>
          </div>
          <p className="mb-3 text-sm text-muted-foreground">{t('clearDataDesc')}</p>
          <button
            onClick={async () => {
              if (!confirm(tc('confirm'))) return;
              setClearing(true);
              try {
                const res = await fetch('/api/clear-database', { method: 'POST' });
                if (!res.ok) throw new Error('Failed to clear database');
                toast.success(t('clearDataSuccess'));
                window.location.reload();
              } catch (err) {
                toast.error(tc('error'), {
                  description: err instanceof Error ? err.message : tc('unknown'),
                });
              } finally {
                setClearing(false);
              }
            }}
            disabled={clearing}
            className="flex items-center justify-center gap-2 rounded-lg border border-destructive/30 px-4 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            {clearing ? tc('loading') : t('clearData')}
          </button>
        </div>
      </div>
    </div>
  );
}