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

  const handleImageLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setNaturalDimensions({
      width: img.naturalWidth,
      height: img.naturalHeight,
    });
  };

  const hasDetections = detections.length > 0;

  return (
    <div className={cn('space-y-2.5', className)}>
      {/* View Mode Segmented Control Header */}
      {annotatedBase64 && (
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 font-medium">
            Viewport Projection
          </span>

          {/* Segmented Control Track */}
          <div className="bg-zinc-900 border border-zinc-800 p-0.5 rounded-md flex items-center gap-0.5">
            <button
              onClick={() => onViewModeChange('annotated')}
              className={cn(
                'px-3 py-1 text-xs font-mono uppercase rounded-md transition-all cursor-pointer',
                viewMode === 'annotated'
                  ? 'bg-zinc-800 text-zinc-100 font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              )}
            >
              Analysed
            </button>
            <button
              onClick={() => onViewModeChange('raw')}
              className={cn(
                'px-3 py-1 text-xs font-mono uppercase rounded-md transition-all cursor-pointer',
                viewMode === 'raw'
                  ? 'bg-zinc-800 text-zinc-100 font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              )}
            >
              Original
            </button>
            <button
              onClick={() => onViewModeChange('svg_overlay')}
              className={cn(
                'px-3 py-1 text-xs font-mono uppercase rounded-md transition-all cursor-pointer',
                viewMode === 'svg_overlay'
                  ? 'bg-zinc-800 text-zinc-100 font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              )}
            >
              Vector
            </button>
          </div>
        </div>
      )}

      {/* Main Inspection Viewport Frame */}
      <div className="relative rounded-md overflow-hidden border border-zinc-800 bg-zinc-950 flex items-center justify-center min-h-[320px]">
        <AnimatePresence mode="wait">
          {viewMode === 'annotated' && annotatedBase64 ? (
            <motion.img
              key="annotated"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              src={`data:image/jpeg;base64,${annotatedBase64}`}
              alt="Annotated Inspection Telemetry"
              className="w-full h-auto max-h-[72vh] object-contain block"
            />
          ) : (
            <div className="relative w-full h-full flex items-center justify-center">
              <motion.img
                key="raw"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                src={previewUrl}
                onLoad={handleImageLoad}
                alt="Container Raw Preview"
                className="w-full h-auto max-h-[72vh] object-contain block"
              />

              {/* Scalable SVG Bounding Box Layer */}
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

        {/* Neural Scanning Overlay */}
        {isAnalyzing && (
          <div
            className="absolute inset-0 bg-zinc-950/75 backdrop-blur-[2px] flex flex-col items-center justify-center overflow-hidden z-20"
            aria-live="polite"
            aria-busy="true"
          >
            <motion.div
              initial={{ top: '-5%' }}
              animate={{ top: '105%' }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
              className="absolute left-0 w-full h-0.5 bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.8)] z-10"
            />

            <div className="relative z-20 flex flex-col items-center p-5 bg-zinc-900 border border-zinc-800 rounded-md shadow-xl">
              <Loader2 className="w-8 h-8 text-blue-400 animate-spin mb-2.5" />
              <p className="text-zinc-200 font-mono text-xs tracking-widest uppercase">
                Neural Scan in Progress...
              </p>
              <span className="text-[11px] font-mono text-blue-400 font-semibold mt-1">
                {(elapsedMs / 1000).toFixed(1)}s elapsed
              </span>
              <span className="text-[10px] font-mono text-zinc-400 mt-0.5">
                YOLOv5 ONNX Runtime Engine
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
