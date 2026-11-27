import { CheckCircle2, Cpu, ScanLine } from 'lucide-react';

const supportedDetections = ['Deframe', 'Dent', 'Hole', 'Minor-Dent', 'Rust'];

export function InspectionGuide() {
  return (
    <div className="space-y-6 xl:border-l xl:border-line xl:pl-6">
      <div>
        <div className="flex items-center gap-2 text-accent">
          <ScanLine className="h-4 w-4" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
            Inspection guide
          </span>
        </div>
        <h2 className="mt-3 text-lg font-semibold tracking-tight text-ink">
          Upload once. Inspect every detail.
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          AegisLogix runs a computer-vision pass on the image and returns localized damage
          boxes, confidence scores, and an annotated view for review.
        </p>
      </div>

      <div className="border-t border-line pt-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          Detected classes
        </p>
        <ul className="mt-3 space-y-2">
          {supportedDetections.map((detection) => (
            <li key={detection} className="flex items-center gap-2 text-xs text-ink-muted">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal" />
              <span>{detection}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-line pt-5">
        <div className="flex items-center gap-2 text-ink-muted">
          <Cpu className="h-4 w-4" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em]">
            Model runtime
          </span>
        </div>
        <dl className="mt-3 space-y-2 font-mono text-[11px]">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink-subtle">Input</dt>
            <dd className="text-ink-muted">416 × 416</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink-subtle">Runtime</dt>
            <dd className="text-ink-muted">ONNX</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink-subtle">Threshold</dt>
            <dd className="text-ink-muted">0.40</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink-subtle">Storage</dt>
            <dd className="text-ink-muted">Session only</dd>
          </div>
        </dl>
      </div>

      <div className="rounded-xl border border-teal-border bg-teal-soft p-3 text-xs leading-5 text-teal">
        One image at a time. Upload a JPEG, PNG, or WebP up to 10 MB to begin a new inspection.
      </div>
    </div>
  );
}
