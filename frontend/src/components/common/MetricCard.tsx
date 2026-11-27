import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: ReactNode;
  variant?: 'default' | 'critical' | 'minor' | 'success';
  className?: string;
}

export function MetricCard({
  label,
  value,
  subtext,
  icon,
  variant = 'default',
  className,
}: MetricCardProps) {
  const valueColorStyles = {
    default: 'text-ink',
    critical: 'text-danger',
    minor: 'text-warning',
    success: 'text-success',
  };

  return (
    <div className={cn('flex flex-col gap-1 px-4 py-3', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          {label}
        </span>
        {icon && <div className="text-ink-subtle">{icon}</div>}
      </div>

      <span
        className={cn(
          'font-mono text-2xl font-semibold tracking-tight',
          valueColorStyles[variant]
        )}
      >
        {value}
      </span>

      {subtext && <span className="text-[10px] text-ink-subtle">{subtext}</span>}
    </div>
  );
}
