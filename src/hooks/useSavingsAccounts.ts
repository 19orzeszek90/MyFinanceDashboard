'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ApiResponse } from '@/types/api';
import type { SavingsAccount } from '@/types/savings';

interface UseSavingsAccountsOptions {
  status?: string;
  accountType?: string;
  search?: string;
  limit?: number;
}

export function useSavingsAccounts(options?: UseSavingsAccountsOptions) {
  const [accounts, setAccounts] = useState<SavingsAccount[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (options?.status) params.set('status', options.status);
      if (options?.accountType) params.set('accountType', options.accountType);
      if (options?.search) params.set('search', options.search);
      if (options?.limit) params.set('limit', String(options.limit));

      const res = await fetch(`/api/savings?${params}`);
      if (!res.ok) throw new Error('Failed to fetch savings accounts');
      const json: ApiResponse<SavingsAccount[]> = await res.json();
      setAccounts(json.data);
      setTotal(json.meta?.total ?? json.data.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [options?.status, options?.accountType, options?.search, options?.limit]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const createAccount = async (data: any) => {
    const res = await fetch('/api/savings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Failed to create savings account');
    }
    await fetchAccounts();
    return res.json();
  };

  const updateAccount = async (id: string, data: any) => {
    const res = await fetch(`/api/savings/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Failed to update savings account');
    }
    await fetchAccounts();
    return res.json();
  };

  const deleteAccount = async (id: string) => {
    const res = await fetch(`/api/savings/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Failed to delete savings account');
    }
    await fetchAccounts();
    return res.json();
  };

  return {
    accounts,
    total,
    loading,
    error,
    refetch: fetchAccounts,
    createAccount,
    updateAccount,
    deleteAccount,
  };
}