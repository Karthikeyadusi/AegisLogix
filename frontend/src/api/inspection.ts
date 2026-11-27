import { apiRequest } from './client';
import type {
  AnalysisResponse,
  HealthResponse,
  ReadinessResponse,
} from '../types/api';

/**
 * Which backend contract to use.
 *
 * - "corten" (default): Corten's /predict endpoint (ONNX Runtime backend).
 * - "aegis": the AegisLogix /api/v1/analyze endpoint.
 *
 * Set VITE_API_MODE in .env / Vercel to switch back after deploying the
 * AegisLogix backend.
 */
const API_MODE = (import.meta.env.VITE_API_MODE || 'corten').trim().toLowerCase();

interface CortenDetection {
  class: string;
  conf: number;
  bbox_xyxy: [number, number, number, number];
}

interface CortenPredictResponse {
  image_data: string;
  detections: CortenDetection[];
  count: number;
  total_issues: number;
}

function normalizeCortenResponse(raw: CortenPredictResponse): AnalysisResponse {
  return {
    status: 'success',
    total_issues: raw.total_issues ?? raw.count,
    details: (raw.detections ?? []).map((detection) => ({
      class_name: detection.class,
      confidence: detection.conf,
      bbox: detection.bbox_xyxy,
    })),
    image_data: raw.image_data,
  };
}

/**
 * Inspection API services with a small adapter for the Corten backend.
 */
export const inspectionApi = {
  /**
   * Submit a container image for neural damage detection.
   */
  async analyzeContainer(file: File): Promise<AnalysisResponse> {
    const formData = new FormData();
    formData.append('file', file);

    if (API_MODE === 'aegis') {
      return apiRequest<AnalysisResponse>('/api/v1/analyze', {
        method: 'POST',
        body: formData,
      });
    }

    const raw = await apiRequest<CortenPredictResponse>('/predict', {
      method: 'POST',
      body: formData,
    });

    return normalizeCortenResponse(raw);
  },

  /**
   * Check backend process liveness.
   *
   * Corten returns only {"status":"ok"}; the AegisLogix backend also
   * returns a version. Normalize both shapes here.
   */
  async getHealth(): Promise<HealthResponse> {
    const raw = await apiRequest<{ status: string; version?: string }>('/health', {
      method: 'GET',
    });

    return {
      status: raw.status,
      version: raw.version ?? (API_MODE === 'corten' ? 'Corten 1.0.0' : 'AegisLogix'),
    };
  },

  /**
   * Check backend model readiness.
   *
   * Corten has no /ready endpoint, so fall back to /health in Corten mode.
   */
  async getReadiness(): Promise<ReadinessResponse> {
    if (API_MODE === 'corten') {
      const health = await inspectionApi.getHealth();
      const ready = health.status === 'ok' || health.status === 'healthy';
      return {
        status: ready ? 'ready' : 'not_ready',
        model_loaded: ready,
        model_path: 'corten_v1.onnx',
      };
    }

    return apiRequest<ReadinessResponse>('/ready', {
      method: 'GET',
    });
  },
};
