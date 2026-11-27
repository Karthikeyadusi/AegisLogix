import { Badge } from '../common/Badge';
import type { DetectionDetail } from '../../types/api';
import { cn } from '../../lib/utils';

export interface TelemetryRowProps {
  detail: DetectionDetail;
  index: number;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
}

export function TelemetryRow({
  detail,
  index,
  isSelected,
  isHovered,
  onSelect,
  onHover,
}: TelemetryRowProps) {
  const isCritical = detail.confidence >= 0.7;
  const confPct = (detail.confidence * 100).toFixed(1);
  const [x1, y1, x2, y2] = detail.bbox;
  const isActive = isSelected || isHovered;

  return (
    <div
      onMouseEnter={() => onHover(index)}
      onMouseLeave={() => onHover(null)}
      onClick={() => onSelect(index)}
      tabIndex={0}
      role="button"
      aria-label={`Anomaly ${index + 1}: ${detail.class_name}, ${confPct}% confidence`}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(index);
        }
      }}
      className={cn(
        'group cursor-pointer select-none px-4 py-3 transition-colors',
        isActive ? 'bg-accent-soft' : 'hover:bg-surface-sunken'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-surface-sunken font-mono text-[10px] font-semibold text-ink-muted">
            {index + 1}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{detail.class_name}</p>
            <p className="mt-1 font-mono text-[10px] text-ink-subtle">
              BBOX [{x1}, {y1}, {x2}, {y2}]
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="font-mono text-xs font-semibold text-ink">{confPct}%</span>
          <Badge variant={isCritical ? 'critical' : 'minor'}>
            {isCritical ? 'CRITICAL' : 'MINOR'}
          </Badge>
        </div>
      </div>

      <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-sunken">
        <div
          className={cn('h-full rounded-full', isCritical ? 'bg-danger' : 'bg-warning')}
          style={{ width: `${Math.min(100, Math.max(0, detail.confidence * 100))}%` }}
        />
      </div>
    </div>
  );
}
