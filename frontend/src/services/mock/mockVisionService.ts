import { VisionJob } from '../../types/inspection';
import type {
  CreateVisionJobPayload,
  SubmitReviewPayload,
} from '../api/visionService';

/**
 * Clearly isolated deterministic mock service used only when VITE_USE_MOCK=true.
 * Never invoked silently as a fallback for failed live API requests.
 */
export const mockVisionService = {
  async checkHealth(): Promise<{ status: string; mode: 'mock' }> {
    return { status: 'ok (demo mode)', mode: 'mock' };
  },

  async createJob(payload: CreateVisionJobPayload): Promise<VisionJob> {
    return {
      jobId: `MOCK-JOB-${payload.inspectionId}`,
      inspectionId: payload.inspectionId,
      status: 'processing',
      stage: 'Validating image quality (simulated)',
      isMock: true,
    };
  },

  async getJob(jobId: string): Promise<VisionJob> {
    return {
      jobId,
      inspectionId: jobId.replace('MOCK-JOB-', ''),
      status: 'completed',
      stage: 'Preparing structured findings (simulated)',
      isMock: true,
    };
  },

  async getInspection(inspectionId: string): Promise<Record<string, unknown>> {
    return {
      inspectionId,
      isDemoData: true,
      note: 'Simulated inspection record pending live FastAPI backend connection.',
    };
  },

  async submitReview(payload: SubmitReviewPayload): Promise<{ saved: boolean; mode: 'mock' }> {
    return {
      saved: Boolean(payload.inspectionId),
      mode: 'mock',
    };
  },

  async getEvidence(evidenceId: string): Promise<Record<string, unknown>> {
    return {
      evidenceId,
      isDemoData: true,
      source: 'mock-reference-bank',
    };
  },
};
