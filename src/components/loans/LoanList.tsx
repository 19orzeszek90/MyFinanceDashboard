'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Paperclip, Plus } from 'lucide-react';
import { cn, formatCurrency, formatDate, calculateProgress } from '@/lib/utils';
import type { Loan } from '@/types/loan';
import { LoanCard } from './LoanCard';
import { LoanFilters } from './LoanFilters';
import { DataTable } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoanStatusBadge } from './LoanStatusBadge';
import { createColumnHelper } from '@tanstack/react-table';

type LoanStatus = 'all' | 'active' | 'archived' | 'paid';
type SortField = 'name' | 'amount' | 'date' | 'progress';
type ViewMode = 'card' | 'table';

interface LoanListProps {
  loans: Loan[];
  total: number;
  loading: boolean;
  error: string | null;
  onRefetch: () => void;
}

const columnHelper = createColumnHelper<Loan>();

export function LoanList({ loans, total, loading, error, onRefetch }: LoanListProps) {
  const router = useRouter();
  const t = useTranslations('loans');

  const [status, setStatus] = useState<LoanStatus>('all');
  const [sortBy, setSortBy] = useState<SortField>('date');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [documentsCountByLoanId, setDocumentsCountByLoanId] = useState<Record<string, number>>({});

  useEffect(() => {
    async function fetchDocumentsCounts() {
      if (!loans.length) {
        setDocumentsCountByLoanId({});
        return;
      }
      try {
        const params = new URLSearchParams({
          ownerType: 'loan',
          ownerIds: loans.map((loan) => loan.id).join(','),
        });
        const res = await fetch(`/api/obligation-documents/counts?${params.toString()}`);
        if (!res.ok) return;
        const json = await res.json();
        setDocumentsCountByLoanId(json.data || {});
      } catch {
        setDocumentsCountByLoanId({});
      }
    }

    fetchDocumentsCounts();
  }, [loans]);

  // Filter and sort
  const filteredLoans = useMemo(() => {
    let result = [...loans];

    // Filter by status
    if (status !== 'all') {
      result = result.filter((l) => l.status === status);
    }

    // Filter by search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.bank.toLowerCase().includes(q) ||
          l.category?.toLowerCase().includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'amount':
          return parseFloat(b.totalAmount) - parseFloat(a.totalAmount);
        case 'date':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'progress':
          return (
            calculateProgress(b.paidPayments, b.totalPayments) -
            calculateProgress(a.paidPayments, a.totalPayments)
          );
        default:
          return 0;
      }
    });

    return result;
  }, [loans, status, search, sortBy]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: t('loanName'),
        cell: (info) => (
          <div>
            <p className="font-medium text-foreground inline-flex items-center gap-1.5">
              <span>{info.getValue()}</span>
              {(documentsCountByLoanId[info.row.original.id] || 0) > 0 && (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Paperclip className="h-3.5 w-3.5" />
                  {documentsCountByLoanId[info.row.original.id]}
                </span>
              )}
            </p>
            <p className="text-xs text-muted-foreground">{info.row.original.bank}</p>
          </div>
        ),
      }),
      columnHelper.accessor('totalAmount', {
        header: t('totalAmount'),
        cell: (info) => formatCurrency(info.getValue(), info.row.original.currency),
        sortingFn: 'basic',
      }),
      columnHelper.accessor('remainingAmount', {
        header: t('remainingAmount'),
        cell: (info) => (
          <span className="font-semibold">
            {formatCurrency(info.getValue(), info.row.original.currency)}
          </span>
        ),
      }),
      columnHelper.accessor('monthlyPayment', {
        header: t('monthlyPayment'),
        cell: (info) => formatCurrency(info.getValue(), info.row.original.currency),
      }),
      columnHelper.display({
        id: 'progress',
        header: t('sortProgress'),
        cell: (info) => {
          const progress = calculateProgress(
            info.row.original.paidPayments,
            info.row.original.totalPayments
          );
          return (
            <div className="flex items-center gap-2 min-w-[100px]">
              <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground tabular-nums w-10 text-right">
                {progress}%
              </span>
            </div>
          );
        },
      }),
      columnHelper.accessor('status', {
        header: t('status.active'),
        cell: (info) => <LoanStatusBadge status={info.getValue()} />,
      }),
    ],
    [documentsCountByLoanId, t]
  );

  const handleRowClick = useCallback(
    (loan: Loan) => {
      router.push(`/loans/${loan.id}`);
    },
    [router]
  );

  if (error) {
    return (
      <EmptyState
        icon={Plus}
        title={t('error', { fallback: 'Error loading loans' })}
        description={error}
        action={{
          label: t('addNew'),
          onClick: () => router.push('/loans?add=true'),
        }}
      />
    );
  }

  if (!loading && loans.length === 0) {
    return (
      <EmptyState
        icon={Plus}
        title={t('noLoans')}
        description={t('noLoansDesc')}
        action={{
          label: t('addNew'),
          onClick: () => router.push('/loans?add=true'),
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <LoanFilters
        status={status}
        onStatusChange={setStatus}
        sortBy={sortBy}
        onSortChange={setSortBy}
        search={search}
        onSearchChange={setSearch}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {viewMode === 'card' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredLoans.map((loan, i) => (
            <LoanCard
              key={loan.id}
              loan={{ ...loan, documentsCount: documentsCountByLoanId[loan.id] || 0 }}
              index={i}
            />
          ))}
        </div>
      ) : (
        <DataTable
          columns={columns as any}
          data={filteredLoans}
          onRowClick={handleRowClick}
          isLoading={loading}
          emptyMessage={t('noLoans')}
        />
      )}

      {!loading && filteredLoans.length > 0 && (
        <p className="text-center text-xs text-muted-foreground">
          Showing {filteredLoans.length} of {total} loans
        </p>
      )}
    </div>
  );
}