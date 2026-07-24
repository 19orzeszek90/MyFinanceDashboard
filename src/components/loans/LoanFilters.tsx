'use client';

import { useState } from 'react';
import { LayoutGrid, List, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

type LoanStatus = 'all' | 'active' | 'archived' | 'paid';
type SortField = 'name' | 'amount' | 'date' | 'progress';
type ViewMode = 'card' | 'table';

interface LoanFiltersProps {
  status: LoanStatus;
  onStatusChange: (status: LoanStatus) => void;
  sortBy: SortField;
  onSortChange: (sort: SortField) => void;
  search: string;
  onSearchChange: (value: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

const statusFilters: { value: LoanStatus; labelKey: string }[] = [
  { value: 'all', labelKey: 'filterAll' },
  { value: 'active', labelKey: 'filterActive' },
  { value: 'archived', labelKey: 'filterArchived' },
  { value: 'paid', labelKey: 'filterPaid' },
];

const sortOptions: { value: SortField; labelKey: string }[] = [
  { value: 'name', labelKey: 'sortName' },
  { value: 'amount', labelKey: 'sortAmount' },
  { value: 'date', labelKey: 'sortDate' },
  { value: 'progress', labelKey: 'sortProgress' },
];

export function LoanFilters({
  status,
  onStatusChange,
  sortBy,
  onSortChange,
  search,
  onSearchChange,
  viewMode,
  onViewModeChange,
}: LoanFiltersProps) {
  const t = useTranslations('loans');
  const tc = useTranslations('common');
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="space-y-3">
      {/* Status tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
        {statusFilters.map((filter) => (
          <button
            key={filter.value}
            onClick={() => onStatusChange(filter.value)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              status === filter.value
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {t(filter.labelKey)}
          </button>
        ))}
      </div>

      {/* Search, sort, view toggle */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={tc('search')}
            className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortField)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground transition-colors focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {t(opt.labelKey)}
            </option>
          ))}
        </select>

        {/* View toggle */}
        <div className="flex rounded-lg border border-input overflow-hidden">
          <button
            onClick={() => onViewModeChange('card')}
            className={cn(
              'flex h-9 w-9 items-center justify-center transition-colors',
              viewMode === 'card' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground'
            )}
            title={t('cardView')}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => onViewModeChange('table')}
            className={cn(
              'flex h-9 w-9 items-center justify-center transition-colors',
              viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground'
            )}
            title={t('tableView')}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}