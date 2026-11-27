import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { AlertCircle, RefreshCw, Trash2 } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { cn } from '../../lib/utils';
import {
  ACCEPTED_IMAGE_TYPES,
  formatFileSize,
  validateImageFile,
  type FilePickerHandle,
} from '../../lib/file';

export interface SelectedImageBarProps {
  file: File;
  previewUrl: string;
  isAnalyzing: boolean;
  onFileSelect: (file: File) => void;
  onRemove: () => void;
  className?: string;
}

export const SelectedImageBar = forwardRef<FilePickerHandle, SelectedImageBarProps>(
  function SelectedImageBar(
    { file, previewUrl, isAnalyzing, onFileSelect, onRemove, className },
    ref
  ) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [validationError, setValidationError] = useState<string | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        open: () => inputRef.current?.click(),
      }),
      []
    );

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
      const nextFile = event.target.files?.[0];
      if (nextFile) {
        const error = validateImageFile(nextFile);
        setValidationError(error);

        if (!error) {
          onFileSelect(nextFile);
        }
      }
      event.target.value = '';
    };

    return (
      <div className={cn('space-y-2', className)}>
        <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-surface-sunken">
              <img
                src={previewUrl}
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium text-ink">{file.name}</p>
                <Badge variant={isAnalyzing ? 'mono' : 'online'}>
                  {isAnalyzing ? 'Analyzing' : 'Ready'}
                </Badge>
              </div>
              <p className="mt-1 font-mono text-[10px] text-ink-subtle">
                {formatFileSize(file.size)} · {file.type.split('/')[1]?.toUpperCase() || 'IMAGE'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              disabled={isAnalyzing}
              title={isAnalyzing ? 'Wait for the current analysis to finish' : 'Replace image'}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Replace
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onRemove}
              disabled={isAnalyzing}
              className="text-danger hover:bg-danger-soft hover:text-danger"
              title={isAnalyzing ? 'Wait for the current analysis to finish' : 'Remove image'}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </Button>
          </div>

          <input
            type="file"
            ref={inputRef}
            onChange={handleFileChange}
            accept={ACCEPTED_IMAGE_TYPES}
            className="hidden"
            tabIndex={-1}
          />
        </div>

        {validationError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft p-3 text-xs text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}
      </div>
    );
  }
);
