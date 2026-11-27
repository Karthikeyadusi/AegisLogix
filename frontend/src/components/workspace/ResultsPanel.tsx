import { Timer } from 'lucide-react';
import { Badge } from '../common/Badge';
import { TelemetryList } from './TelemetryList';
import { WorkspaceActions } from './WorkspaceActions';
import type { AnalysisResponse } from '../../types/api';
import { cn } from '../../lib/utils';

export interface ResultsPanelProps {
  data: AnalysisResponse;
  fileName: string;
  inferenceMs: number | null;
  selectedIndex: number | null;
  hoveredIndex: number | null;
  activeClassFilter: string | null;
  onSelectAnomaly: (index: number | null) => void;
  onHoverAnomaly: (index: number | null) => void;
  onFilterClass: (className: string | null) => void;
  onReset: () => void;
  className?: string;
}

export function ResultsPanel({
  data,
  fileName,
  inferenceMs,
  selectedIndex,
  hoveredIndex,
  activeClassFilter,
  onSelectAnomaly,
  onHoverAnomaly,
  onFilterClass,
  onReset,
  className,
}: ResultsPanelProps) {
  const issueLabel = data.total_issues === 1 ? 'issue' : 'issues';
  const detectionLabel = data.details.length === 1 ? 'detection' : 'detections';

  return (
    <div
      id="inspection-results"
      className={cn(
        'scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]',
        className
      )}
    >
      <div className="border-b border-line px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
              Inspection results
            </p>
            <h2 className="mt-1 truncate text-base font-semibold tracking-tight text-ink">
              {fileName}
            </h2>
          </div>
          <Badge variant="online">Complete</Badge>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-ink-subtle">
          <span>
            {data.total_issues} {issueLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {data.details.length} {detectionLabel}
          </span>
          {inferenceMs !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Timer className="h-3 w-3" />
                {(inferenceMs / 1000).toFixed(2)}s
              </span>
            </>
          )}
        </div>
      </div>

      <div className="space-y-5 p-5">
        <TelemetryList
          totalIssues={data.total_issues}
          details={data.details}
          selectedIndex={selectedIndex}
          hoveredIndex={hoveredIndex}
          activeClassFilter={activeClassFilter}
          onSelectAnomaly={onSelectAnomaly}
          onHoverAnomaly={onHoverAnomaly}
          onFilterClass={onFilterClass}
        />

        <div id="workspace-actions" className="scroll-mt-24 border-t border-line pt-4">
          <WorkspaceActions data={data} fileName={fileName} onReset={onReset} />
        </div>
      </div>
    </div>
  );
}
