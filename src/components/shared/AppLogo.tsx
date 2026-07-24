import { cn } from '@/lib/utils';

interface AppLogoProps {
  className?: string;
  compact?: boolean;
}

export function AppLogo({ className, compact = false }: AppLogoProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <svg
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="h-10 w-10 shrink-0"
      >
        <defs>
          <linearGradient id="app-logo-bg" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="hsl(221 83% 53%)" />
            <stop offset="1" stopColor="hsl(217 91% 60%)" />
          </linearGradient>
          <linearGradient id="app-logo-line" x1="14" y1="31" x2="34" y2="17" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="hsl(38 92% 50%)" />
            <stop offset="1" stopColor="hsl(142 71% 45%)" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#app-logo-bg)" />
        <rect x="10" y="11" width="28" height="22" rx="6" fill="rgba(255,255,255,0.12)" />
        <path d="M14 29L20 24L25 27L33 18" fill="none" stroke="url(#app-logo-line)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="33" cy="18" r="3" fill="hsl(142 71% 45%)" />
        <rect x="12" y="35" width="10" height="3" rx="1.5" fill="rgba(255,255,255,0.72)" />
        <rect x="25" y="35" width="11" height="3" rx="1.5" fill="rgba(255,255,255,0.42)" />
      </svg>

      {!compact && (
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold uppercase tracking-[0.22em] text-primary/80">
            Finance
          </p>
          <p className="truncate text-lg font-semibold leading-none text-foreground">
            Dashboard
          </p>
        </div>
      )}
    </div>
  );
}