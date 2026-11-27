import { useReducer, useCallback } from 'react';
import { inspectionApi } from '../api/inspection';
import { ApiError } from '../api/client';
import type { AnalysisResponse } from '../types/api';

type AnalysisState =
  | { status: 'idle'; data: null; error: null; errorCode: null; durationMs: null }
  | { status: 'analyzing'; data: null; error: null; errorCode: null; durationMs: null }
  | {
      status: 'success';
      data: AnalysisResponse;
      error: null;
      errorCode: null;
      durationMs: number;
    }
  | { status: 'error'; data: null; error: string; errorCode: string; durationMs: null };

type AnalysisAction =
  | { type: 'START' }
  | { type: 'SUCCESS'; payload: AnalysisResponse; durationMs: number }
  | { type: 'ERROR'; message: string; code: string }
  | { type: 'RESET' };

function analysisReducer(state: AnalysisState, action: AnalysisAction): AnalysisState {
  switch (action.type) {
    case 'START':
      return { status: 'analyzing', data: null, error: null, errorCode: null, durationMs: null };
    case 'SUCCESS':
      return {
        status: 'success',
        data: action.payload,
        error: null,
        errorCode: null,
        durationMs: action.durationMs,
      };
    case 'ERROR':
      return {
        status: 'error',
        data: null,
        error: action.message,
        errorCode: action.code,
        durationMs: null,
      };
    case 'RESET':
      return { status: 'idle', data: null, error: null, errorCode: null, durationMs: null };
    default:
      return state;
  }
}

const initialState: AnalysisState = {
  status: 'idle',
  data: null,
  error: null,
  errorCode: null,
  durationMs: null,
};

/**
 * Custom React hook for image analysis async state machine.
 * Guarantees zero impossible states (e.g. concurrent loading and error states).
 */
export function useAnalysis() {
  const [state, dispatch] = useReducer(analysisReducer, initialState);

  const analyze = useCallback(async (file: File) => {
    dispatch({ type: 'START' });
    const startedAt = performance.now();
    try {
      const response = await inspectionApi.analyzeContainer(file);
      const durationMs = Math.max(0, Math.round(performance.now() - startedAt));
      dispatch({ type: 'SUCCESS', payload: response, durationMs });
    } catch (err) {
      if (err instanceof ApiError) {
        dispatch({ type: 'ERROR', message: err.message, code: err.code });
      } else {
        const message = err instanceof Error ? err.message : 'An unknown error occurred.';
        dispatch({ type: 'ERROR', message, code: 'UNKNOWN_ERROR' });
      }
    }
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  return {
    state,
    status: state.status,
    data: state.data,
    error: state.error,
    errorCode: state.errorCode,
    durationMs: state.durationMs,
    isAnalyzing: state.status === 'analyzing',
    isSuccess: state.status === 'success',
    isError: state.status === 'error',
    analyze,
    reset,
  };
}
