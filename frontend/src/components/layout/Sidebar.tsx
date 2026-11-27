import {
  FileSearch,
  FolderDown,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  X,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { formatFileSize } from '../../lib/file';

export type WorkspaceSection = 'workspace' | 'results' | 'exports';

export interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isReady: boolean;
  isChecking: boolean;
  statusText: string;
  version: string | null;
  statusError: string | null;
  onRecheck: () => void;
  fileName: string | null;
  fileSize: number | null;
  hasResults: boolean;
  isAnalyzing: boolean;
  activeSection: WorkspaceSection;
  onNavigate: (target: WorkspaceSection) => void;
  onNewInspection: () => void;
}

interface NavItem {
  id: WorkspaceSection;
  label: string;
  icon: LucideIcon;
  disabled: boolean;
}

export function Sidebar({
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  isReady,
  isChecking,
  statusText,
  version,
  statusError,
  onRecheck,
  fileName,
  fileSize,
  hasResults,
  isAnalyzing,
  activeSection,
  onNavigate,
  onNewInspection,
}: SidebarProps) {
  const navItems: NavItem[] = [
    { id: 'workspace', label: 'Inspection', icon: ScanLine, disabled: false },
    { id: 'results', label: 'Results', icon: FileSearch, disabled: !hasResults },
    { id: 'exports', label: 'Exports', icon: FolderDown, disabled: !hasResults },
  ];

  const statusDotClass = isChecking
    ? 'bg-warning animate-pulse'
    : isReady
      ? 'bg-success'
      : statusError
        ? 'bg-danger'
        : 'bg-warning';

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[280px] shrink-0 flex-col border-r border-line bg-surface text-ink transition-[width,transform] duration-200 ease-out lg:sticky lg:inset-y-auto lg:top-0 lg:z-30 lg:h-screen lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
          collapsed ? 'lg:w-20' : 'lg:w-[272px]'
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
            <ShieldCheck className="h-5 w-5" />
          </div>

          <div className={cn('min-w-0 flex-1', collapsed && 'lg:hidden')}>
            <p className="truncate text-sm font-semibold tracking-tight text-ink">AegisLogix</p>
            <p className="truncate text-[10px] font-medium uppercase tracking-[0.14em] text-ink-subtle">
              Industrial vision
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-sunken hover:text-ink lg:flex"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-sunken hover:text-ink lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className={cn('px-3 pt-4', collapsed && 'lg:px-2')}>
          <button
            type="button"
            onClick={onNewInspection}
            disabled={(!fileName && !hasResults) || isAnalyzing}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-lg border border-accent bg-accent px-3 py-2.5 text-sm font-medium text-accent-contrast transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50',
              collapsed && 'lg:justify-center lg:px-0'
            )}
            title={
              collapsed
                ? isAnalyzing
                  ? 'Wait for the current analysis to finish'
                  : 'New inspection'
                : undefined
            }
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span className={cn('truncate', collapsed && 'lg:hidden')}>New inspection</span>
          </button>
        </div>

        <div
          className={cn(
            'px-4 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-subtle',
            collapsed && 'lg:hidden'
          )}
        >
          Workspace
        </div>

        <nav aria-label="Workspace sections" className="space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                disabled={item.disabled}
                aria-current={isActive ? 'page' : undefined}
                title={collapsed ? item.label : undefined}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                  isActive
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-muted hover:bg-surface-sunken hover:text-ink',
                  collapsed && 'lg:justify-center lg:px-0'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className={cn('truncate', collapsed && 'lg:hidden')}>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className={cn('px-3 pt-5', collapsed && 'lg:px-2')}>
          <div
            className={cn(
              'rounded-xl border border-line bg-surface-sunken p-3',
              collapsed && 'lg:px-1.5 lg:py-2'
            )}
          >
            <div className="flex items-center gap-2.5">
              <span className={cn('h-2 w-2 shrink-0 rounded-full', statusDotClass)} />

              <div className={cn('min-w-0 flex-1', collapsed && 'lg:hidden')}>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
                  Backend
                </p>
                <p className="mt-0.5 truncate text-xs font-medium text-ink">
                  {isChecking ? 'Checking connection' : statusText}
                </p>
                {version && (
                  <p className="mt-0.5 truncate font-mono text-[10px] text-ink-subtle">{version}</p>
                )}
              </div>

              <button
                type="button"
                onClick={onRecheck}
                disabled={isChecking}
                aria-label="Recheck backend status"
                title={statusError ?? 'Recheck backend status'}
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-subtle transition-colors hover:bg-surface hover:text-ink disabled:cursor-wait',
                  collapsed && 'lg:ml-auto'
                )}
              >
                {isChecking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className={cn('px-3 pt-3', collapsed && 'lg:hidden')}>
          <div className="rounded-xl border border-line bg-surface p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
                Current session
              </p>
              <span className="font-mono text-[10px] text-ink-subtle">
                {fileName ? '1 image' : '0 images'}
              </span>
            </div>
            <p className="mt-2 truncate text-xs font-medium text-ink">
              {fileName ?? 'No image staged'}
            </p>
            <p className="mt-1 font-mono text-[10px] text-ink-subtle">
              {fileName ? formatFileSize(fileSize) : 'Awaiting upload'}
            </p>
          </div>
        </div>

        <div className={cn('px-4 pt-3 text-[10px] font-mono text-ink-subtle', collapsed && 'lg:hidden')}>
          YOLOv5 · ONNX 416
        </div>

        <div className="mt-auto border-t border-line px-4 py-3">
          <div className={cn('flex items-center justify-between gap-2', collapsed && 'lg:justify-center')}>
            <span className={cn('text-[10px] text-ink-subtle', collapsed && 'lg:hidden')}>
              AegisLogix v2.0.0
            </span>
            <span className="font-mono text-[10px] text-ink-subtle">{collapsed ? 'v2' : 'ONNX'}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
