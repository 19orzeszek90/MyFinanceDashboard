'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

interface ActionMenuItem {
  label: string;
  onClick: () => void;
}

interface ActionButton {
  label: string;
  onClick: () => void;
  icon?: React.ElementType;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  menuItems?: ActionMenuItem[];
}

interface PageHeaderProps {
  title: string;
  description?: string;
  showBack?: boolean;
  backHref?: string;
  actions?: ActionButton[];
  className?: string;
}

const variantStyles = {
  primary:
    'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary:
    'border bg-background hover:bg-muted',
  ghost:
    'hover:bg-muted',
};

export function PageHeader({
  title,
  description,
  showBack = false,
  backHref,
  actions,
  className,
}: PageHeaderProps) {
  const router = useRouter();
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(event.target as Node)) {
        setOpenMenuIndex(null);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleBack = () => {
    if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        'mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            onClick={handleBack}
            className="rounded-lg p-2 transition-colors hover:bg-muted"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      {actions && actions.length > 0 && (
        <div ref={menuRef} className="flex items-center gap-2">
          {actions.map((action, index) => {
            const Icon = action.icon || Plus;
            const hasMenu = !!action.menuItems?.length;

            return (
              <div key={index} className="relative">
                <button
                  onClick={() => {
                    if (hasMenu) {
                      setOpenMenuIndex(openMenuIndex === index ? null : index);
                      return;
                    }
                    action.onClick();
                  }}
                  disabled={action.disabled}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50',
                    variantStyles[action.variant || 'primary']
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {action.label}
                </button>

                {hasMenu && openMenuIndex === index && (
                  <div className="absolute right-0 z-20 mt-2 min-w-44 rounded-lg border border-input bg-card p-1 shadow-lg">
                    {action.menuItems!.map((item) => (
                      <button
                        key={item.label}
                        onClick={() => {
                          item.onClick();
                          setOpenMenuIndex(null);
                        }}
                        className="block w-full rounded-md px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}