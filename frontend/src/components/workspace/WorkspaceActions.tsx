import { FileDown, FileJson, RefreshCw } from 'lucide-react';
import { Button } from '../common/Button';
import { exportToJson, exportToTextReport } from '../../lib/export';
import type { AnalysisResponse } from '../../types/api';

export interface WorkspaceActionsProps {
  data: AnalysisResponse;
  fileName: string;
  onReset: () => void;
  className?: string;
}

export function WorkspaceActions({
  data,
  fileName,
  onReset,
  className,
}: WorkspaceActionsProps) {
  return (
    <div className={className}>
      <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
        Export & reset
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => exportToTextReport(data, fileName)}
          className="w-full justify-center"
        >
          <FileDown className="h-3.5 w-3.5" />
          Text report
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => exportToJson(data, fileName)}
          className="w-full justify-center"
        >
          <FileJson className="h-3.5 w-3.5" />
          Export JSON
        </Button>
      </div>

      <Button
        type="button"
        variant="secondary"
        size="md"
        onClick={onReset}
        className="mt-2 w-full justify-center"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        New inspection scan
      </Button>
    </div>
  );
}
