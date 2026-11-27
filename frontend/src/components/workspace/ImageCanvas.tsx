import { useState, useEffect, type SyntheticEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { BoundingBoxOverlay } from './BoundingBoxOverlay';
import type { DetectionDetail } from '../../types/api';
import type { ViewMode } from '../../hooks/useWorkspaceState';
import { cn } from '../../lib/utils';

export interface ImageCanvasProps {
  previewUrl: string;
  annotatedBase64: string | null;
  detections: DetectionDetail[];
  isAnalyzing: boolean;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  selectedIndex: number | null;
  hoveredIndex: number | null;
  onSelectAnomaly: (index: number | null) => void;
  onHoverAnomaly: (index: number | null) => void;
  className?: string;
}

const viewModes: Array<{ id: ViewMode; label: string }> = [
  { id: 'annotated', label: 'Annotated' },
  { id: 'raw', label: 'Original' },
  { id: 'svg_overlay', label: 'Vector' },
];

export function ImageCanvas({
  previewUrl,
  annotatedBase64,
  detections,
  isAnalyzing,
  viewMode,
  onViewModeChange,
  selectedIndex,
  hoveredIndex,
  onSelectAnomaly,
  onHoverAnomaly,
  className,
}: ImageCanvasProps) {
  const [naturalDimensions, setNaturalDimensions] = useState<{
    width: number;
    height: number;
  }>({ width: 0, height: 0 });

  const [elapsedMs, setElapsedMs] = useState<number>(0);

  useEffect(() => {
    if (!isAnalyzing) {
      const resetTimer = setTimeout(() => setElapsedMs(0), 0);
      return () => clearTimeout(resetTimer);
    }

    const startTime = Date.now();
    const timer = setInterval(() => {
      setElapsedMs(Date.now() - startTime);
    }, 100);

    return () => clearInterval(timer);
  }, [isAnalyzing]);

  const handleImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const image = event.currentTarget;
    setNaturalDimensions({
      width: image.naturalWidth,
      height: image.naturalHeight,
    });
  };

  const hasDetections = detections.length > 0;

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
            Viewport
          </p>
          <p className="mt-1 text-sm font-medium text-ink">Inspection image</p>
        </div>

        {annotatedBase64 && (
          <div
            className="inline-flex w-fit items-center gap-1 rounded-lg border border-line bg-surface-sunken p-1"
            role="group"
            aria-label="Image view mode"
          >
            {viewModes.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onViewModeChange(mode.id)}
                aria-pressed={viewMode === mode.id}
                className={cn(
                  'rounded-md px-3 py-1.5 text-[11px] font-medium transition-colors',
                  viewMode === mode.id
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface-sunken sm:min-h-[420px]">
        <AnimatePresence mode="wait">
          {viewMode === 'annotated' && annotatedBase64 ? (
            <motion.img
              key="annotated"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              src={`data:image/jpeg;base64,${annotatedBase64}`}
              alt="Annotated inspection result"
              className="block h-auto max-h-[72vh] w-full object-contain"
            />
          ) : (
            <div className="relative flex h-full w-full items-center justify-center">
              <motion.img
                key="raw"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                src={previewUrl}
                onLoad={handleImageLoad}
                alt="Original container preview"
                className="block h-auto max-h-[72vh] w-full object-contain"
              />

              {viewMode === 'svg_overlay' && hasDetections && (
                <BoundingBoxOverlay
                  detections={detections}
                  naturalWidth={naturalDimensions.width}
                  naturalHeight={naturalDimensions.height}
                  selectedIndex={selectedIndex}
                  hoveredIndex={hoveredIndex}
                  onSelectAnomaly={onSelectAnomaly}
                  onHoverAnomaly={onHoverAnomaly}
                />
              )}
            </div>
          )}
        </AnimatePresence>

        {isAnalyzing && (
          <div
            className="absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden bg-canvas/80 backdrop-blur-[2px]"
            aria-live="polite"
            aria-busy="true"
          >
            <motion.div
              initial={{ top: '-5%' }}
              animate={{ top: '105%' }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
              className="absolute left-0 z-10 h-px w-full bg-accent"
            />

            <div className="relative z-20 flex flex-col items-center rounded-xl border border-line bg-surface px-6 py-5 shadow-[var(--shadow-popover)]">
              <Loader2 className="mb-3 h-7 w-7 animate-spin text-accent" />
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink">
                Running inference
              </p>
              <span className="mt-1 font-mono text-[11px] font-medium text-accent">
                {(elapsedMs / 1000).toFixed(1)}s elapsed
              </span>
              <span className="mt-0.5 font-mono text-[10px] text-ink-subtle">
                YOLOv5 · ONNX Runtime
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-ink-subtle">
        <span>
          {viewMode === 'annotated'
            ? 'Annotated output'
            : viewMode === 'svg_overlay'
              ? 'Vector overlay'
              : 'Source image'}
        </span>
        <span>
          {naturalDimensions.width > 0
            ? `${naturalDimensions.width} × ${naturalDimensions.height}px`
            : 'Single image inspection'}
        </span>
      </div>
    </div>
  );
}
