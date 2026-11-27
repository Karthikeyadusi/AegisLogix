import { forwardRef, useImperativeHandle, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { AlertCircle, Info, Upload } from 'lucide-react';
import { cn } from '../../lib/utils';
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_FILE_SIZE_MB,
  validateImageFile,
  type FilePickerHandle,
} from '../../lib/file';

export interface DropzoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
  isBackendReady?: boolean;
  className?: string;
}

export const Dropzone = forwardRef<FilePickerHandle, DropzoneProps>(function Dropzone(
  { onFileSelect, disabled = false, isBackendReady = true, className },
  ref
) {
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(
    ref,
    () => ({
      open: () => fileInputRef.current?.click(),
    }),
    []
  );

  const validateAndProcess = (file: File) => {
    const error = validateImageFile(file);
    setValidationError(error);

    if (!error) {
      onFileSelect(file);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      validateAndProcess(file);
    }
    event.target.value = '';
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    const file = event.dataTransfer.files[0];
    if (file) {
      validateAndProcess(file);
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        tabIndex={disabled ? -1 : 0}
        role="button"
        aria-label="Upload a container image"
        aria-disabled={disabled}
        onKeyDown={(event) => {
          if ((event.key === 'Enter' || event.key === ' ') && !disabled) {
            event.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={cn(
          'group relative flex min-h-[360px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed px-6 py-12 text-center transition-colors duration-200 sm:min-h-[440px]',
          isDragging
            ? 'border-accent bg-accent-soft'
            : 'border-line-strong bg-surface hover:border-accent hover:bg-surface-raised',
          disabled && 'pointer-events-none cursor-not-allowed opacity-60'
        )}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept={ACCEPTED_IMAGE_TYPES}
          className="hidden"
          tabIndex={-1}
        />

        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/20 bg-accent-soft text-accent transition-transform duration-200 group-hover:-translate-y-0.5">
          <Upload className="h-6 w-6" />
        </div>

        <h2 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
          Drop a container image here
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-ink-muted">
          or{' '}
          <span className="font-medium text-accent underline decoration-accent/40 underline-offset-4">
            browse files
          </span>{' '}
          from your device.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {['JPG', 'PNG', 'WEBP'].map((format) => (
            <span
              key={format}
              className="rounded-full border border-line bg-surface-sunken px-2.5 py-1 font-mono text-[10px] font-medium text-ink-muted"
            >
              {format}
            </span>
          ))}
          <span className="rounded-full border border-line bg-surface-sunken px-2.5 py-1 font-mono text-[10px] font-medium text-ink-muted">
            MAX {MAX_FILE_SIZE_MB} MB
          </span>
        </div>

        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
          One image at a time · analyzed automatically
        </p>
      </div>

      {!isBackendReady && (
        <div className="flex items-start gap-2.5 rounded-xl border border-warning-border bg-warning-soft p-3 text-xs text-warning">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Backend initializing. The first request may take 15–30 seconds if the service is
            waking from sleep.
          </span>
        </div>
      )}

      {validationError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft p-3 text-xs text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
});
