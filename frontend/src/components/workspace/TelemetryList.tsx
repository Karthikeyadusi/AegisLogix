import { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { TelemetryRow } from './TelemetryRow';
import { MetricCard } from '../common/MetricCard';
import type { DetectionDetail } from '../../types/api';
import { cn } from '../../lib/utils';

export interface TelemetryListProps {
  totalIssues: number;
  details: DetectionDetail[];
  selectedIndex: number | null;
  hoveredIndex: number | null;
  activeClassFilter: string | null;
  onSelectAnomaly: (index: number | null) => void;
  onHoverAnomaly: (index: number | null) => void;
  onFilterClass: (className: string | null) => void;
  className?: string;
}

export function TelemetryList({
  totalIssues,
  details,
  selectedIndex,
  hoveredIndex,
  activeClassFilter,
  onSelectAnomaly,
  onHoverAnomaly,
  onFilterClass,
  className,
}: TelemetryListProps) {
  const classBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    details.forEach((detail) => {
      counts[detail.class_name] = (counts[detail.class_name] || 0) + 1;
    });
    return counts;
  }, [details]);

  const uniqueClasses = useMemo(() => Object.keys(classBreakdown), [classBreakdown]);

  const criticalCount = useMemo(
    () => details.filter((detail) => detail.confidence >= 0.7).length,
    [details]
  );
  const minorCount = useMemo(
    () => details.filter((detail) => detail.confidence < 0.7).length,
    [details]
  );

  const filteredDetailsWithIndex = useMemo(() => {
    return details
      .map((detail, originalIndex) => ({ detail, originalIndex }))
      .filter(({ detail }) => {
        if (!activeClassFilter) return true;
        return detail.class_name.toLowerCase() === activeClassFilter.toLowerCase();
      });
  }, [details, activeClassFilter]);

  if (details.length === 0) {
    return (
      <div
        className={cn(
          'rounded-xl border border-success-border bg-success-soft p-6 text-center',
          className
        )}
      >
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-success-border bg-surface text-success">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div className="mt-3 space-y-1">
          <h4 className="text-sm font-semibold text-success">No structural damage detected</h4>
          <p className="mx-auto max-w-xs text-xs leading-5 text-ink-muted">
            Neural inspection pass complete. No structural anomalies met or exceeded the 0.40
            confidence threshold.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-5', className)}>
      <div className="grid grid-cols-2 divide-x divide-line overflow-hidden rounded-xl border border-line bg-surface-sunken">
        <MetricCard
          label="Critical"
          value={criticalCount}
          subtext="Conf ≥ 70%"
          variant={criticalCount > 0 ? 'critical' : 'default'}
          icon={<AlertTriangle className="h-4 w-4" />}
        />
        <MetricCard
          label="Minor"
          value={minorCount}
          subtext="Conf < 70%"
          variant={minorCount > 0 ? 'minor' : 'default'}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
      </div>

      {uniqueClasses.length > 1 && (
        <div className="space-y-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Filter damage type
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onFilterClass(null)}
              className={cn(
                'rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors',
                activeClassFilter === null
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink'
              )}
            >
              ALL ({totalIssues})
            </button>
            {uniqueClasses.map((className) => (
              <button
                key={className}
                type="button"
                onClick={() => onFilterClass(className)}
                className={cn(
                  'rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase transition-colors',
                  activeClassFilter?.toLowerCase() === className.toLowerCase()
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink'
                )}
              >
                {className} ({classBreakdown[className]})
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Detections ({filteredDetailsWithIndex.length})
          </span>
          {activeClassFilter && (
            <button
              type="button"
              onClick={() => onFilterClass(null)}
              className="text-[11px] font-medium text-accent hover:underline"
            >
              Clear filter
            </button>
          )}
        </div>

        {filteredDetailsWithIndex.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface-sunken p-6 text-center font-mono text-xs text-ink-subtle">
            No detections match the selected filter.
          </div>
        ) : (
          <div className="max-h-[42vh] divide-y divide-line overflow-y-auto rounded-xl border border-line bg-surface">
            {filteredDetailsWithIndex.map(({ detail, originalIndex }) => (
              <TelemetryRow
                key={originalIndex}
                detail={detail}
                index={originalIndex}
                isSelected={selectedIndex === originalIndex}
                isHovered={hoveredIndex === originalIndex}
                onSelect={(index) => onSelectAnomaly(selectedIndex === index ? null : index)}
                onHover={onHoverAnomaly}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
