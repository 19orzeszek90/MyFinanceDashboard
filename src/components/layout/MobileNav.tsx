'use client';

import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  LayoutDashboard,
  PiggyBank,
  CreditCard,
  Settings,
  Wallet,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';

interface MobileNavItem {
  href: string;
  labelKey: string;
  icon: React.ElementType;
}

const navItems: MobileNavItem[] = [
  { href: '/', labelKey: 'dashboard', icon: LayoutDashboard },
  { href: '/loans', labelKey: 'loans', icon: PiggyBank },
  { href: '/savings', labelKey: 'savings', icon: Wallet },
  { href: '/obligations', labelKey: 'obligations', icon: CreditCard },
  { href: '/settings', labelKey: 'settings', icon: Settings },
];

export function MobileNav() {
  const t = useTranslations('nav');
  const pathname = usePathname();

  const isActive = (href: string) => {
    const normalizedPath = pathname.replace(/^\/(en|pl)/, '') || '/';
    if (href === '/') return normalizedPath === '/';
    return normalizedPath.startsWith(href);
  };

  return (
    <nav className="fixed bottom-0 left-0 z-30 flex w-full items-center justify-around border-t bg-card px-2 pb-safe lg:hidden">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors',
              active
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{t(item.labelKey)}</span>
          </Link>
        );
      })}
    </nav>
  );
}