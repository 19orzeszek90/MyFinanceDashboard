'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | React.ReactNode;
  description?: string;
  accentColor?: 'primary' | 'accent' | 'warning' | 'destructive';
  className?: string;
  trend?: {
    direction: 'up' | 'down';
    value: string;
  };
}

const accentStyles: Record<string, string> = {
  primary: 'from-primary to-blue-400',
  accent: 'from-accent to-emerald-400',
  warning: 'from-warning to-amber-400',
  destructive: 'from-destructive to-red-400',
};

const accentBorders: Record<string, string> = {
  primary: 'border-l-primary',
  accent: 'border-l-accent',
  warning: 'border-l-warning',
  destructive: 'border-l-destructive',
};

export function StatCard({
  icon: Icon,
  label,
  value,
  description,
  accentColor = 'primary',
  className,
  trend,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'relative overflow-hidden rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md',
        'before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-gradient-to-b',
        accentStyles[accentColor],
        className
      )}
    >
      {/* Watermark icon — always square, never distorts layout */}
      <div className="pointer-events-none absolute bottom-1 right-1 opacity-[0.07]">
        <Icon className="h-20 w-20" />
      </div>

      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="truncate text-sm font-medium text-muted-foreground">{label}</p>
          <p className="truncate text-2xl font-bold tracking-tight text-foreground">
            {value}
          </p>
          {description && (
            <p className="truncate text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      </div>

      {trend && (
        <div className="mt-3 flex items-center gap-1">
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-xs font-medium',
              trend.direction === 'up'
                ? 'text-accent'
                : 'text-destructive'
            )}
          >
            <svg
              className={cn(
                'h-3 w-3',
                trend.direction === 'down' && 'rotate-180'
              )}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 15l-6-6-6 6" />
            </svg>
            {trend.value}
          </span>
        </div>
      )}
    </motion.div>
  );
}
