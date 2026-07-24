'use client';

import React, { useTransition } from 'react';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { Languages, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LocaleSwitcherProps {
  className?: string;
}

const locales = [
  { code: 'pl', label: 'Polski' },
  { code: 'en', label: 'English' },
] as const;

export function LocaleSwitcher({ className }: LocaleSwitcherProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [open, setOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const switchLocale = (newLocale: 'en' | 'pl') => {
    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
    });
    setOpen(false);
  };

  const currentLocale = locales.find((l) => l.code === locale);

  return (
    <div ref={dropdownRef} className={cn('relative', className)}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        disabled={isPending}
        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Languages className="h-4 w-4" />
        <span className="hidden sm:inline">
          {currentLocale?.label ?? locale}
        </span>
        <ChevronDown
          className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-36 overflow-hidden rounded-lg border bg-popover shadow-lg">
          {locales.map((loc) => (
            <button
              key={loc.code}
              onClick={() => switchLocale(loc.code)}
              className={cn(
                'flex w-full items-center px-3 py-2 text-left text-sm transition-colors hover:bg-muted',
                locale === loc.code
                  ? 'font-medium text-primary'
                  : 'text-popover-foreground'
              )}
            >
              {loc.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}