'use client';

import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  PiggyBank,
  CreditCard,
  Settings,
  Wallet,
  X,
  ReceiptText,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { AppLogo } from '@/components/shared/AppLogo';
import { APP_NAME } from '@/lib/constants';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface NavItem {
  href: string;
  labelKey: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { href: '/', labelKey: 'dashboard', icon: LayoutDashboard },
  { href: '/loans', labelKey: 'loans', icon: PiggyBank },
  { href: '/savings', labelKey: 'savings', icon: Wallet },
  { href: '/obligations', labelKey: 'obligations', icon: CreditCard },
  { href: '/tax', labelKey: 'taxThreshold', icon: ReceiptText },
  { href: '/settings', labelKey: 'settings', icon: Settings },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const t = useTranslations('nav');
  const pathname = usePathname();

  const isActive = (href: string) => {
    // Strip locale prefix from pathname for comparison
    const normalizedPath = pathname.replace(/^\/(en|pl)/, '') || '/';
    if (href === '/') return normalizedPath === '/';
    return normalizedPath.startsWith(href);
  };

  return (
    <>
      {/* Desktop sidebar - always visible on lg+ */}
      <aside className="fixed left-0 top-0 z-30 hidden h-full w-64 flex-col border-r bg-card lg:flex">
        <SidebarContent
          navItems={navItems}
          isActive={isActive}
          t={t}
        />
      </aside>

      {/* Mobile sidebar - overlay */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-0 top-0 z-50 flex h-full w-64 flex-col border-r bg-card lg:hidden"
          >
            {/* Close button on mobile */}
            <div className="flex h-16 items-center justify-between border-b px-4">
              <AppLogo compact />
              <button
                onClick={onClose}
                className="rounded-lg p-2 transition-colors hover:bg-muted"
                aria-label={t('closeMenu') || 'Close menu'}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <SidebarContent
              navItems={navItems}
              isActive={isActive}
              t={t}
              onItemClick={onClose}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarContent({
  navItems,
  isActive,
  t,
  onItemClick,
}: {
  navItems: NavItem[];
  isActive: (href: string) => boolean;
  t: (key: string) => string;
  onItemClick?: () => void;
}) {
  return (
    <>
      {/* Logo / Brand */}
      <div className="hidden h-16 items-center border-b px-6 lg:flex">
        <AppLogo />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onItemClick}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{t(item.labelKey)}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t px-4 py-4">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>
    </>
  );
}