export function Footer() {
  return (
    <footer className="border-t border-line px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-2 text-[11px] text-ink-subtle sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono">
          <span className="font-medium text-ink-muted">AegisLogix v2.0.0</span>
          <span aria-hidden="true">·</span>
          <span>YOLOv5</span>
          <span aria-hidden="true">·</span>
          <span>ONNX Runtime</span>
          <span aria-hidden="true">·</span>
          <span>FastAPI</span>
          <span aria-hidden="true">·</span>
          <span>React</span>
        </div>

        <div className="text-[10px] uppercase tracking-[0.14em]">Industrial inspection engine</div>
      </div>
    </footer>
  );
}
