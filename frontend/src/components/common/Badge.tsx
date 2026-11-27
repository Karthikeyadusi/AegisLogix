import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'critical' | 'minor' | 'online' | 'mono';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variantStyles = {
    default: 'border-line bg-surface-sunken text-ink-muted',
    critical: 'border-danger-border bg-danger-soft text-danger',
    minor: 'border-warning-border bg-warning-soft text-warning',
    online: 'border-success-border bg-success-soft text-success',
    mono: 'border-line bg-surface-sunken font-mono text-[10px] text-ink-muted',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
