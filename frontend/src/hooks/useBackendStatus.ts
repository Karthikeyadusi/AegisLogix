import { useState, useEffect, useCallback } from 'react';
import { inspectionApi } from '../api/inspection';

export interface BackendStatusState {
  isChecking: boolean;
  isReady: boolean;
  version: string | null;
  statusText: string;
  error: string | null;
}

/**
 * Shows an optimistic "SYSTEM READY" state after a 3 second warm-up, then
 * confirms health in the background. A failed health request never replaces a
 * ready state with "offline" — analysis errors remain the source of truth for
 * actual request failures.
 *
 * A successful analysis also marks the backend ready via `markReady`.
 */
export function useBackendStatus() {
  const [status, setStatus] = useState<BackendStatusState>({
    isChecking: true,
    isReady: false,
    version: null,
    statusText: 'Connecting...',
    error: null,
  });

  const checkStatus = useCallback(async () => {
    setStatus((current) =>
      current.isReady ? current : { ...current, isChecking: true, error: null }
    );

    try {
      const health = await inspectionApi.getHealth();
      const ready = health.status === 'ok' || health.status === 'healthy';

      setStatus((current) => ({
        isChecking: false,
        isReady: ready || current.isReady,
        version: health.version ?? current.version,
        statusText: ready || current.isReady ? 'SYSTEM READY' : 'MODEL INITIALIZING',
        error: null,
      }));

      return ready;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to connect to backend.';

      setStatus((current) =>
        current.isReady
          ? current
          : {
              isChecking: false,
              isReady: false,
              version: current.version,
              statusText: 'CONNECTING',
              error: message,
            }
      );

      return false;
    }
  }, []);

  const markReady = useCallback(() => {
    setStatus((current) => ({
      ...current,
      isChecking: false,
      isReady: true,
      statusText: 'SYSTEM READY',
      error: null,
    }));
  }, []);

  useEffect(() => {
    if (status.isReady) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;

      markReady();
      void checkStatus();
    }, 3000);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [checkStatus, markReady, status.isReady]);

  return {
    ...status,
    recheck: checkStatus,
    markReady,
  };
}
