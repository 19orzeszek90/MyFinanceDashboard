'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Circle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn, formatCurrency } from '@/lib/utils';
import type { Payment } from '@/types/payment';
import type { Loan } from '@/types/loan';

interface PaymentCalendarProps {
  payments: Payment[];
  loans: Loan[];
  onPaymentClick?: (payment: Payment) => void;
}

const statusDotColors: Record<string, string> = {
  pending: 'bg-yellow-500',
  paid: 'bg-accent',
  missed: 'bg-destructive',
  skipped: 'bg-gray-400',
};

export function PaymentCalendar({ payments, loans, onPaymentClick }: PaymentCalendarProps) {
  const t = useTranslations('payments');
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const loanMap = useMemo(() => {
    const map = new Map<string, Loan>();
    loans.forEach((l) => map.set(l.id, l));
    return map;
  }, [loans]);

  // Group payments by date for the current month
  const paymentsByDate = useMemo(() => {
    const map = new Map<string, Payment[]>();
    payments.forEach((p) => {
      const date = p.dueDate;
      if (!map.has(date)) map.set(date, []);
      map.get(date)!.push(p);
    });
    return map;
  }, [payments]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0=Sun

  // Build calendar grid
  const calendarDays = useMemo(() => {
    const days: (number | null)[] = [];
    // Empty slots before first day (Polish: Monday=1, so adjust)
    const startOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1; // Mon=0
    for (let i = 0; i < startOffset; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(d);
    return days;
  }, [firstDayOfWeek, daysInMonth]);

  const prevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const formatDateStr = (day: number) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  return (
    <div className="rounded-xl border bg-card p-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={prevMonth}
          className="rounded-lg p-1.5 transition-colors hover:bg-muted text-muted-foreground"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h3 className="text-base font-semibold text-foreground">
          {monthNames[month]} {year}
        </h3>
        <button
          onClick={nextMonth}
          className="rounded-lg p-1.5 transition-colors hover:bg-muted text-muted-foreground"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Day headers */}
      <div className="mb-2 grid grid-cols-7">
        {dayNames.map((name) => (
          <div
            key={name}
            className="py-1 text-center text-xs font-medium text-muted-foreground"
          >
            {name}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} />;

          const dateStr = formatDateStr(day);
          const dayPayments = paymentsByDate.get(dateStr) || [];
          const isToday = dateStr === todayStr;

          return (
            <motion.button
              key={dateStr}
              whileTap={{ scale: 0.95 }}
              onClick={() => dayPayments[0] && onPaymentClick?.(dayPayments[0])}
              className={cn(
                'flex flex-col items-center justify-start rounded-lg p-1.5 transition-colors min-h-[52px]',
                isToday
                  ? 'bg-primary/10 border border-primary/30'
                  : 'hover:bg-muted',
                dayPayments.length > 0 && 'cursor-pointer'
              )}
            >
              <span
                className={cn(
                  'text-xs font-medium',
                  isToday ? 'text-primary' : 'text-foreground'
                )}
              >
                {day}
              </span>
              {dayPayments.length > 0 && (
                <div className="mt-1 flex flex-wrap justify-center gap-0.5">
                  {dayPayments.slice(0, 3).map((p, idx) => (
                    <div
                      key={p.id}
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        statusDotColors[p.status] || 'bg-gray-400'
                      )}
                      title={`${p.installmentNumber} · ${formatCurrency(p.amount, loanMap.get(p.loanId)?.currency || 'PLN')}`}
                    />
                  ))}
                  {dayPayments.length > 3 && (
                    <span className="text-[10px] text-muted-foreground">
                      +{dayPayments.length - 3}
                    </span>
                  )}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-4 border-t pt-3">
        {Object.entries(statusDotColors).map(([status, color]) => (
          <div key={status} className="flex items-center gap-1.5">
            <div className={cn('h-2 w-2 rounded-full', color)} />
            <span className="text-xs text-muted-foreground">
              {t(`statusLabels.${status}`)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}