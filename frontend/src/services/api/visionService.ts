import { API_CONFIG, apiRequest } from './client';
import { VisionJob } from '../../types/inspection';
import { mockVisionService } from '../mock/mockVisionService';

export interface CreateVisionJobPayload {
  inspectionId: string;
  partLabel: string;
  expectedView: string;
  roiXyxy: [number, number, number, number];
  imageDataUrl?: string;
}

export interface SubmitReviewPayload {
  inspectionId: string;
  reviewerName: string;
  decision: 'needs_followup' | 'evidence_sufficient' | 'request_recapture';
  notes: string;
}

export const visionService = {
  isMockMode(): boolean {
    return API_CONFIG.useMock;
  },

  async checkHealth(): Promise<{ status: string; mode: 'mock' | 'live' }> {
    if (API_CONFIG.useMock) {
      return mockVisionService.checkHealth();
    }
    const data = await apiRequest<{ status: string }>('/health');
    return { status: data.status, mode: 'live' };
  },

  async createJob(payload: CreateVisionJobPayload): Promise<VisionJob> {
    if (API_CONFIG.useMock) {
      return mockVisionService.createJob(payload);
    }
    return apiRequest<VisionJob>('/vision/jobs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getJob(jobId: string): Promise<VisionJob> {
    if (API_CONFIG.useMock) {
      return mockVisionService.getJob(jobId);
    }
    return apiRequest<VisionJob>(`/vision/jobs/${encodeURIComponent(jobId)}`);
  },

  async getInspection(inspectionId: string): Promise<Record<string, unknown>> {
    if (API_CONFIG.useMock) {
      return mockVisionService.getInspection(inspectionId);
    }
    return apiRequest<Record<string, unknown>>(
      `/vision/inspections/${encodeURIComponent(inspectionId)}`
    );
  },

  async submitReview(payload: SubmitReviewPayload): Promise<{ saved: boolean; mode: 'mock' | 'live' }> {
    if (API_CONFIG.useMock) {
      return mockVisionService.submitReview(payload);
    }
    const result = await apiRequest<{ saved: boolean }>('/vision/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { ...result, mode: 'live' };
  },

  async getEvidence(evidenceId: string): Promise<Record<string, unknown>> {
    if (API_CONFIG.useMock) {
      return mockVisionService.getEvidence(evidenceId);
    }
    return apiRequest<Record<string, unknown>>(
      `/vision/evidence/${encodeURIComponent(evidenceId)}`
    );
  },
};
