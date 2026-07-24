'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Payment } from '@/types/payment';
import type { ApiResponse } from '@/types/api';

interface UsePaymentsOptions {
  loanId?: string;
  status?: string;
  limit?: number;
}

export function usePayments(options?: UsePaymentsOptions) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (options?.loanId) params.set('loanId', options.loanId);
      if (options?.status) params.set('status', options.status);
      if (options?.limit) params.set('limit', String(options.limit));

      const res = await fetch(`/api/payments?${params}`);
      if (!res.ok) throw new Error('Failed to fetch payments');
      const json: ApiResponse<Payment[]> = await res.json();
      setPayments(json.data);
      setTotal(json.meta?.total ?? json.data.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [options?.loanId, options?.status, options?.limit]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const markAsPaid = async (id: string, data?: { paidDate?: string; paidAmount?: number; notes?: string }) => {
    const res = await fetch(`/api/payments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'paid', ...data }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Failed to mark payment as paid');
    }
    await fetchPayments();
    return res.json();
  };

  const updatePayment = async (id: string, data: any) => {
    const res = await fetch(`/api/payments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Failed to update payment');
    }
    await fetchPayments();
    return res.json();
  };

  const bulkMarkPaid = async (paymentIds: string[], paidDate?: string) => {
    const res = await fetch('/api/payments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentIds, status: 'paid', paidDate }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Failed to bulk update payments');
    }
    await fetchPayments();
    return res.json();
  };

  return { payments, total, loading, error, refetch: fetchPayments, markAsPaid, updatePayment, bulkMarkPaid };
}