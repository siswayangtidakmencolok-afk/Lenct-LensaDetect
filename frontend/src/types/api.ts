export type ProduceQualityClass = 'damaged' | 'dried' | 'old' | 'ripe' | 'unripe';

export type BatchCondition = ProduceQualityClass | 'mixed' | 'unknown';

export type RiskLevel = 'low' | 'moderate' | 'high' | 'unknown';

export interface BatchContext {
  crop_type: string;
  quantity: number;
  harvest_age: string;
  storage_location: string;
  temperature: number | null;
  humidity: string;
  notes: string;
  image_count: number;
}

export interface PredictionItem {
  filename: string;
  quality: ProduceQualityClass;
  confidence: number; // percentage rounded to 2 decimal places in backend
}

export interface FindingItem {
  type: string;
  message: string;
}

export interface EstimatedAtRisk {
  min: number;
  max: number;
}

export interface AnalysisSummary {
  quality: BatchCondition;
  quality_score: number;
  confidence: number;
  risk_level: RiskLevel;
  risk_score: number;
  risk_factors: string[];
  estimated_at_risk_kg: EstimatedAtRisk;
}

export type DistributionMap = Record<ProduceQualityClass, number>;
export type DistributionPercentageMap = Record<ProduceQualityClass, number>;

export type CircularOptionType = 'Sell Fresh' | 'Process' | 'Preserve' | 'Recover';

export interface AnalyzeSuccessResponse {
  success: true;
  message: string;
  batch: BatchContext;
  analysis: AnalysisSummary;
  distribution: DistributionMap;
  distribution_percentage: DistributionPercentageMap;
  findings: FindingItem[];
  recommendations: string[];
  circular_options: string[];
  predictions: PredictionItem[];
}

export interface AnalyzeErrorResponse {
  success: false;
  message: string;
}

export type AnalyzeResponse = AnalyzeSuccessResponse | AnalyzeErrorResponse;

export interface HealthResponse {
  status: string;
  service: string;
}

export interface BatchImageFile {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  size: number;
}

// ======================================================
// DETECTION API TYPES
// ======================================================

export interface Detection {
  bbox: [number, number, number, number]; // [x, y, w, h] pixel coords
  bbox_format: 'xywh';
  label: ProduceQualityClass;
  confidence: number; // 0.0–1.0
}

export interface ImageDetectionResult {
  filename: string;
  detections: Detection[];
  detection_count: number;
}

export interface DetectSuccessResponse {
  success: true;
  inference_available: true;
  predictions: ImageDetectionResult[];
}

export interface DetectUnavailableResponse {
  success: false;
  inference_available: false;
  message: string;
}

/** Service configured but the Roboflow request failed (HTTP error, timeout, etc.). */
export interface DetectErrorResponse {
  success: false;
  inference_available: true;
  message: string;
}

export type DetectResponse = DetectSuccessResponse | DetectUnavailableResponse | DetectErrorResponse;

export interface DetectHealthResponse {
  inference_available: boolean;
  service: string;
  workspace: string;
  workflow_id: string;
  message?: string;
}

// ======================================================
// CLIENT-SIDE INSPECTION RECORDS (not sent to backend)
// ======================================================

export const CHILI_CLASSES: ProduceQualityClass[] = ['damaged', 'dried', 'ripe', 'old', 'unripe'];

export type InspectionMethod = 'ai' | 'manual';

/** Where the final label for an image came from. */
export type AssessmentSource = 'ai' | 'manual' | 'ai_corrected';

export interface ImageAssessment {
  imageId: string;
  filename: string;
  /** Final label chosen for the image, or null when not yet assessed. */
  label: ProduceQualityClass | null;
  source: AssessmentSource;
  /** Raw detections returned by /api/detect for this image (AI method only). */
  detections?: Detection[];
  notes: string;
}

export type DetectionServiceState = 'checking' | 'ready' | 'not_configured' | 'unreachable';
