'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Loan } from '@/types/loan';
import type { ApiResponse } from '@/types/api';

interface UseLoansOptions {
  status?: string;
  sortBy?: string;
  sortOrder?: string;
  search?: string;
  limit?: number;
}

export function useLoans(options?: UseLoansOptions) {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (options?.status) params.set('status', options.status);
      if (options?.sortBy) params.set('sortBy', options.sortBy);
      if (options?.sortOrder) params.set('sortOrder', options.sortOrder);
      if (options?.search) params.set('search', options.search);
      if (options?.limit) params.set('limit', String(options.limit));

      const res = await fetch(`/api/loans?${params}`);
      if (!res.ok) throw new Error('Failed to fetch loans');
      const json: ApiResponse<Loan[]> = await res.json();
      setLoans(json.data);
      setTotal(json.meta?.total ?? json.data.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [options?.status, options?.sortBy, options?.sortOrder, options?.search, options?.limit]);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  const createLoan = async (data: any) => {
    const res = await fetch('/api/loans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Failed to create loan');
    }
    await fetchLoans();
    return res.json();
  };

  const updateLoan = async (id: string, data: any) => {
    const res = await fetch(`/api/loans/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Failed to update loan');
    }
    await fetchLoans();
    return res.json();
  };

  const archiveLoan = async (id: string) => {
    const res = await fetch(`/api/loans/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'archive' }),
    });
    if (!res.ok) throw new Error('Failed to archive loan');
    await fetchLoans();
  };

  const deleteLoan = async (id: string) => {
    const res = await fetch(`/api/loans/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete loan');
    await fetchLoans();
  };

  return { loans, total, loading, error, refetch: fetchLoans, createLoan, updateLoan, archiveLoan, deleteLoan };
}

export function useLoan(id: string) {
  const [loan, setLoan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/loans/${id}`);
      if (!res.ok) throw new Error('Loan not found');
      const json = await res.json();
      setLoan(json.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { loan, loading, error, refetch };
}