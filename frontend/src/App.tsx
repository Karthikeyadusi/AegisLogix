import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Loader2, ScanLine } from 'lucide-react';

import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { Sidebar, type WorkspaceSection } from './components/layout/Sidebar';
import { Badge } from './components/common/Badge';
import { Button } from './components/common/Button';
import { Dropzone } from './components/workspace/Dropzone';
import { SelectedImageBar } from './components/workspace/SelectedImageBar';
import { ImageCanvas } from './components/workspace/ImageCanvas';
import { InspectionGuide } from './components/workspace/InspectionGuide';
import { ResultsPanel } from './components/workspace/ResultsPanel';

import { useBackendStatus } from './hooks/useBackendStatus';
import { useAnalysis } from './hooks/useAnalysis';
import { useWorkspaceState } from './hooks/useWorkspaceState';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useTheme } from './hooks/useTheme';
import type { FilePickerHandle } from './lib/file';

export default function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('workspace');

  const dropzoneRef = useRef<FilePickerHandle>(null);
  const fileBarRef = useRef<FilePickerHandle>(null);

  const backendStatus = useBackendStatus();
  const markBackendReady = backendStatus.markReady;
  const analysis = useAnalysis();
  const workspace = useWorkspaceState();
  const { theme, toggleTheme } = useTheme();

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    workspace.resetWorkspaceState();
    setActiveSection('workspace');

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    analysis.analyze(file);
  };

  const handleResetWorkspace = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    analysis.reset();
    workspace.resetWorkspaceState();
    setActiveSection('workspace');
    setMobileSidebarOpen(false);
  };

  const handleRetryAnalysis = () => {
    if (selectedFile) {
      analysis.analyze(selectedFile);
    }
  };

  const handleNavigate = (target: WorkspaceSection) => {
    setActiveSection(target);
    setMobileSidebarOpen(false);

    const targetId =
      target === 'workspace'
        ? 'inspection-workspace'
        : target === 'results'
          ? 'inspection-results'
          : 'workspace-actions';

    document.getElementById(targetId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  useKeyboardShortcuts({
    onTriggerUpload: () => {
      if (analysis.isAnalyzing) return;

      if (dropzoneRef.current) {
        dropzoneRef.current.open();
        return;
      }
      fileBarRef.current?.open();
    },
    onResetWorkspace: handleResetWorkspace,
  });

  const hasResults = analysis.isSuccess && analysis.data !== null;
  const detections = analysis.data?.details || [];
  const selectedFileName = selectedFile?.name ?? null;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (hasResults) {
        setActiveSection('results');
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [hasResults]);

  useEffect(() => {
    if (analysis.isSuccess) {
      markBackendReady();
    }
  }, [analysis.isSuccess, markBackendReady]);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#inspection-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:border focus:border-line focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:shadow-[var(--shadow-popover)]"
      >
        Skip to workspace
      </a>

      <div className="flex min-h-screen">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapsed={() => setSidebarCollapsed((current) => !current)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          isReady={backendStatus.isReady}
          isChecking={backendStatus.isChecking}
          statusText={backendStatus.statusText}
          version={backendStatus.version}
          statusError={backendStatus.error}
          onRecheck={backendStatus.recheck}
          fileName={selectedFileName}
          fileSize={selectedFile?.size ?? null}
          hasResults={hasResults}
          isAnalyzing={analysis.isAnalyzing}
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onNewInspection={handleResetWorkspace}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            onOpenSidebar={() => setMobileSidebarOpen(true)}
            isReady={backendStatus.isReady}
            isChecking={backendStatus.isChecking}
            statusText={backendStatus.statusText}
            version={backendStatus.version}
            statusError={backendStatus.error}
            onRecheck={backendStatus.recheck}
            theme={theme}
            onToggleTheme={toggleTheme}
          />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-[1440px] space-y-6">
              <section id="inspection-workspace" className="scroll-mt-24 space-y-6">
                <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-accent">
                      <ScanLine className="h-4 w-4" />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
                        Inspection workspace
                      </span>
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                      Container damage inspection
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
                      Upload a container image to localize structural anomalies, review confidence
                      scores, and export inspection telemetry.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="mono">One image at a time</Badge>
                    {hasResults && analysis.data && (
                      <Badge variant="online">
                        {analysis.data.total_issues}{' '}
                        {analysis.data.total_issues === 1 ? 'issue' : 'issues'}
                      </Badge>
                    )}
                  </div>
                </div>

                {analysis.isError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col gap-3 rounded-xl border border-danger-border bg-danger-soft p-4 text-sm text-danger sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <h2 className="font-semibold">
                          Inspection failed
                          {analysis.errorCode ? ` [${analysis.errorCode}]` : ''}
                        </h2>
                        <p className="mt-1 text-xs leading-5 opacity-80">{analysis.error}</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={handleRetryAnalysis}
                      disabled={!selectedFile}
                      className="shrink-0 self-start"
                    >
                      Retry analysis
                    </Button>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_400px] xl:items-start">
                  <div className="min-w-0">
                    <AnimatePresence mode="wait">
                      {previewUrl && selectedFile ? (
                        <motion.div
                          key="workspace"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="space-y-4"
                        >
                          <SelectedImageBar
                            ref={fileBarRef}
                            file={selectedFile}
                            previewUrl={previewUrl}
                            isAnalyzing={analysis.isAnalyzing}
                            onFileSelect={handleFileSelect}
                            onRemove={handleResetWorkspace}
                          />

                          <ImageCanvas
                            previewUrl={previewUrl}
                            annotatedBase64={analysis.data?.image_data || null}
                            detections={detections}
                            isAnalyzing={analysis.isAnalyzing}
                            viewMode={workspace.viewMode}
                            onViewModeChange={workspace.setViewMode}
                            selectedIndex={workspace.selectedAnomalyIndex}
                            hoveredIndex={workspace.hoveredAnomalyIndex}
                            onSelectAnomaly={workspace.selectAnomaly}
                            onHoverAnomaly={workspace.hoverAnomaly}
                          />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="dropzone"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <Dropzone
                            ref={dropzoneRef}
                            onFileSelect={handleFileSelect}
                            disabled={analysis.isAnalyzing}
                            isBackendReady={backendStatus.isReady}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="min-w-0">
                    {!previewUrl ? (
                      <InspectionGuide />
                    ) : hasResults && analysis.data ? (
                      <ResultsPanel
                        data={analysis.data}
                        fileName={selectedFile?.name || 'container'}
                        inferenceMs={analysis.durationMs}
                        selectedIndex={workspace.selectedAnomalyIndex}
                        hoveredIndex={workspace.hoveredAnomalyIndex}
                        activeClassFilter={workspace.activeClassFilter}
                        onSelectAnomaly={workspace.selectAnomaly}
                        onHoverAnomaly={workspace.hoverAnomaly}
                        onFilterClass={workspace.filterByClass}
                        onReset={handleResetWorkspace}
                      />
                    ) : analysis.isError ? (
                      <div className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
                        <div className="flex items-center gap-2 text-sm font-medium text-ink">
                          <AlertCircle className="h-4 w-4 text-danger" />
                          Results unavailable
                        </div>
                        <p className="mt-2 text-xs leading-5 text-ink-muted">
                          The image is staged, but analysis did not complete. Retry from the
                          alert above, or remove the image to start again.
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
                        <div className="flex items-center gap-2 text-sm font-medium text-ink">
                          <Loader2 className="h-4 w-4 animate-spin text-accent" />
                          Analyzing image
                        </div>
                        <p className="mt-2 text-xs leading-5 text-ink-muted">
                          Results will appear here as soon as inference completes.
                        </p>
                        <div className="mt-4 h-1 overflow-hidden rounded-full bg-surface-sunken">
                          <div className="h-full w-1/2 animate-pulse rounded-full bg-accent" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>
          </main>

          <Footer />
        </div>
      </div>
    </div>
  );
}
