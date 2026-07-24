'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ApiResponse } from '@/types/api';
import type { RecurringExpense } from '@/types/recurring-expense';

interface UseRecurringExpensesOptions {
  status?: string;
  search?: string;
  limit?: number;
}

export function useRecurringExpenses(options?: UseRecurringExpensesOptions) {
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecurringExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (options?.status) params.set('status', options.status);
      if (options?.search) params.set('search', options.search);
      if (options?.limit) params.set('limit', String(options.limit));

      const res = await fetch(`/api/recurring-expenses?${params}`);
      if (!res.ok) throw new Error('Failed to fetch recurring expenses');
      const json: ApiResponse<RecurringExpense[]> = await res.json();
      setRecurringExpenses(json.data);
      setTotal(json.meta?.total ?? json.data.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [options?.status, options?.search, options?.limit]);

  useEffect(() => {
    fetchRecurringExpenses();
  }, [fetchRecurringExpenses]);

  const createRecurringExpense = async (data: any) => {
    const res = await fetch('/api/recurring-expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Failed to create recurring expense');
    }
    await fetchRecurringExpenses();
    return res.json();
  };

  const updateRecurringExpense = async (id: string, data: any) => {
    const res = await fetch(`/api/recurring-expenses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Failed to update recurring expense');
    }
    await fetchRecurringExpenses();
    return res.json();
  };

  const deleteRecurringExpense = async (id: string) => {
    const res = await fetch(`/api/recurring-expenses/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Failed to delete recurring expense');
    }
    await fetchRecurringExpenses();
    return res.json();
  };

  return {
    recurringExpenses,
    total,
    loading,
    error,
    refetch: fetchRecurringExpenses,
    createRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense,
  };
}