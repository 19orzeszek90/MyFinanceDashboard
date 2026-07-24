'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'accent' | 'primary' | 'warning' | 'destructive';
  className?: string;
}

const sizeConfig = {
  sm: { bar: 'h-1.5', text: 'text-xs' },
  md: { bar: 'h-2.5', text: 'text-sm' },
  lg: { bar: 'h-4', text: 'text-sm' },
};

const colorConfig = {
  accent: 'from-accent to-emerald-400',
  primary: 'from-primary to-blue-400',
  warning: 'from-warning to-amber-400',
  destructive: 'from-destructive to-red-400',
};

export function ProgressBar({
  value,
  max = 100,
  label,
  showPercentage = true,
  size = 'md',
  color = 'accent',
  className,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const { bar, text } = sizeConfig[size];

  return (
    <div className={cn('space-y-1', className)}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between">
          {label && (
            <span className={cn('font-medium text-foreground', text)}>
              {label}
            </span>
          )}
          {showPercentage && (
            <span className={cn('text-muted-foreground', text)}>
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div
        className={cn(
          'w-full overflow-hidden rounded-full bg-muted',
          bar
        )}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={cn('h-full rounded-full bg-gradient-to-r', colorConfig[color])}
        />
      </div>
    </div>
  );
}
