export type VehicleType = 'scooter' | 'motorcycle';

export type ObservationLabel =
  | 'Surface Mark Candidate'
  | 'Crack-like Pattern Candidate'
  | 'Unknown Visual Anomaly';

export type InspectionStatus =
  | 'Review Required'
  | 'Needs Recapture'
  | 'No Candidate in Captured Region'
  | 'Unsupported Part or View'
  | 'Insufficient Reference Coverage';

export type RecordStatus =
  | 'completed'
  | 'pending_review'
  | 'retake_required'
  | 'draft';

export type NormalizedROI = {
  /** [x1, y1, x2, y2] normalized between 0 and 1 on oriented image */
  xyxy: [number, number, number, number];
  confirmed: boolean;
};

export interface CandidateObservation {
  id: string;
  label: ObservationLabel;
  roi: [number, number, number, number];
  summary: string;
  referenceEvidenceIds: string[];
  observability: 'clear' | 'partial' | 'occluded';
  requiresHumanReview: true;
}

export interface VisionJob {
  jobId: string;
  inspectionId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  stage: string;
  isMock: boolean;
  error?: string;
}

export interface InspectionRecord {
  id: string;
  vehicleType: VehicleType;
  brand: string;
  model: string;
  registrationNumber?: string;
  thumbnail: string;
  dateTime: string;
  isoDate: string;
  assignedWorker: string;
  workerId: string;
  recordStatus: RecordStatus;
  reviewStatus: InspectionStatus;
  candidateCount: number;
  partLabel: string;
  reportAvailable: boolean;
  isDemoData: true;
}

export interface PendingReviewItem {
  id: string;
  inspectionId: string;
  vehicleModel: string;
  partLabel: string;
  issueSummary: string;
  reviewStatus: InspectionStatus;
  submittedAt: string;
  workerName: string;
  thumbnail: string;
  candidateCount: number;
  isDemoData: true;
}

export interface ActivityDatum {
  day: string;
  completed: number;
  pendingReview: number;
  retakes: number;
}

export interface TaskPackModel {
  id: string;
  brand: string;
  model: string;
  vehicleType: VehicleType;
  defaultTasks: string[];
}
