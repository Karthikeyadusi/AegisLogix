import { Keyboard, Menu, Moon, RefreshCw, Sun } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { Theme } from '../../hooks/useTheme';

export interface HeaderProps {
  onOpenSidebar: () => void;
  isReady: boolean;
  isChecking: boolean;
  statusText: string;
  version: string | null;
  statusError: string | null;
  onRecheck: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}

export function Header({
  onOpenSidebar,
  isReady,
  isChecking,
  statusText,
  version,
  statusError,
  onRecheck,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const statusTitle = [statusText, version, statusError].filter(Boolean).join(' · ');

  const statusDotClass = isChecking
    ? 'bg-warning animate-pulse'
    : isReady
      ? 'bg-success'
      : statusError
        ? 'bg-danger'
        : 'bg-warning';

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
              Workspace
            </p>
            <p className="truncate text-sm font-medium text-ink">Container inspection</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[10px] text-ink-subtle xl:flex">
            <Keyboard className="h-3.5 w-3.5" />
            <span>
              <kbd className="rounded border border-line bg-surface-sunken px-1 py-0.5 font-mono text-[9px] text-ink-muted">
                ⌘↵
              </kbd>{' '}
              Upload
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <kbd className="rounded border border-line bg-surface-sunken px-1 py-0.5 font-mono text-[9px] text-ink-muted">
                Esc
              </kbd>{' '}
              Reset
            </span>
          </div>

          <button
            type="button"
            onClick={onRecheck}
            disabled={isChecking}
            title={statusTitle || 'Recheck backend status'}
            aria-label={`Backend status: ${statusText}. Recheck.`}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs transition-colors hover:bg-surface-sunken disabled:cursor-wait"
          >
            <span className={cn('h-2 w-2 shrink-0 rounded-full', statusDotClass)} />
            <span className="hidden max-w-[140px] truncate font-mono text-[10px] font-medium uppercase tracking-wider text-ink-muted sm:inline">
              {isChecking ? 'Checking...' : statusText}
            </span>
            <RefreshCw
              className={cn('h-3.5 w-3.5 text-ink-subtle', isChecking && 'animate-spin')}
            />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
