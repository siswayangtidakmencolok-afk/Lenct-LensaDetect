import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type {
  AnalyzeSuccessResponse,
  BatchImageFile,
  DetectResponse,
  DetectHealthResponse,
  DetectionServiceState,
  ImageAssessment,
  InspectionMethod,
} from '../types/api';
import { checkBackendHealth, analyzeProduceBatch, detectBatch, checkDetectionHealth } from '../services/api';

interface AnalysisContextType {
  // Model & Backend State
  apiConnected: boolean | null;
  checkingHealth: boolean;
  inferenceAvailable: boolean;
  recheckHealth: () => Promise<void>;
  detectionService: DetectionServiceState;
  detectionHealth: DetectHealthResponse | null;

  // Batch inspection (client-side; labels are not part of the /api/analyze contract)
  inspectionMethod: InspectionMethod;
  setInspectionMethod: (m: InspectionMethod) => void;
  assessments: Record<string, ImageAssessment>;
  setAssessment: (imageId: string, patch: Partial<ImageAssessment> & { filename: string }) => void;
  clearAssessments: () => void;

  // Active in-memory analysis (never saved to localStorage)
  activeAnalysis: AnalyzeSuccessResponse | null;
  uploadedImages: BatchImageFile[];
  setUploadedImages: React.Dispatch<React.SetStateAction<BatchImageFile[]>>;
  addImages: (files: File[]) => void;
  removeImage: (id: string) => void;
  clearImages: () => void;

  // Analysis execution state
  isAnalyzing: boolean;
  analysisError: string | null;
  runAnalysis: (formData: FormData) => Promise<boolean>;
  resetSession: () => void;

  // Detection state
  detectionResult: DetectResponse | null;
  detectionImages: BatchImageFile[];
  setDetectionImages: React.Dispatch<React.SetStateAction<BatchImageFile[]>>;
  addDetectionImages: (files: File[]) => void;
  removeDetectionImage: (id: string) => void;
  clearDetectionImages: () => void;
  isDetecting: boolean;
  detectionError: string | null;
  runDetection: (confThreshold?: number) => Promise<boolean>;
  resetDetection: () => void;
}

const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

// Read inference flag from environment (defaults to false per requirements)
const INFERENCE_AVAILABLE_FLAG = import.meta.env.VITE_INFERENCE_AVAILABLE === 'true';

export const AnalysisProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [apiConnected, setApiConnected] = useState<boolean | null>(null);
  const [checkingHealth, setCheckingHealth] = useState<boolean>(true);
  const [activeAnalysis, setActiveAnalysis] = useState<AnalyzeSuccessResponse | null>(null);
  const [uploadedImages, setUploadedImages] = useState<BatchImageFile[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Detection state
  const [detectionResult, setDetectionResult] = useState<DetectResponse | null>(null);
  const [detectionImages, setDetectionImages] = useState<BatchImageFile[]>([]);
  const [isDetecting, setIsDetecting] = useState<boolean>(false);
  const [detectionError, setDetectionError] = useState<string | null>(null);

  const [detectionService, setDetectionService] = useState<DetectionServiceState>('checking');
  const [detectionHealth, setDetectionHealth] = useState<DetectHealthResponse | null>(null);
  const [inspectionMethod, setInspectionMethod] = useState<InspectionMethod>('manual');
  const [assessments, setAssessments] = useState<Record<string, ImageAssessment>>({});

  const recheckHealth = useCallback(async () => {
    setCheckingHealth(true);
    setDetectionService('checking');
    try {
      const res = await checkBackendHealth();
      setApiConnected(res.status === 'healthy');
    } catch {
      setApiConnected(false);
    }
    try {
      const det = await checkDetectionHealth();
      setDetectionHealth(det);
      setDetectionService(det.inference_available ? 'ready' : 'not_configured');
    } catch {
      setDetectionHealth(null);
      setDetectionService('unreachable');
    } finally {
      setCheckingHealth(false);
    }
  }, []);

  const setAssessment = useCallback(
    (imageId: string, patch: Partial<ImageAssessment> & { filename: string }) => {
      setAssessments((prev) => {
        const base: ImageAssessment = prev[imageId] ?? {
          imageId,
          filename: patch.filename,
          label: null,
          source: 'manual',
          notes: '',
        };
        return { ...prev, [imageId]: { ...base, ...patch, imageId } };
      });
    },
    []
  );

  const clearAssessments = useCallback(() => setAssessments({}), []);

  useEffect(() => {
    recheckHealth();
  }, [recheckHealth]);

  const addImages = useCallback((files: File[]) => {
    const newItems: BatchImageFile[] = files.map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).substring(2, 9)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
    }));
    setUploadedImages((prev) => [...prev, ...newItems]);
  }, []);

  const removeImage = useCallback((id: string) => {
    setUploadedImages((prev) => {
      const itemToRemove = prev.find((item) => item.id === id);
      if (itemToRemove) {
        URL.revokeObjectURL(itemToRemove.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
    setAssessments((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const clearImages = useCallback(() => {
    setUploadedImages((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
  }, []);

  const runAnalysis = useCallback(async (formData: FormData): Promise<boolean> => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const response = await analyzeProduceBatch(formData);
      if (response.success) {
        setActiveAnalysis(response);
        return true;
      } else {
        setAnalysisError(response.message || 'Analysis could not be completed.');
        return false;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to communicate with analysis service';
      setAnalysisError(msg);
      return false;
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const resetSession = useCallback(() => {
    setActiveAnalysis(null);
    setAnalysisError(null);
    setAssessments({});
    clearImages();
  }, [clearImages]);

  // Detection helpers
  const addDetectionImages = useCallback((files: File[]) => {
    const newItems: BatchImageFile[] = files.map((file) => ({
      id: `det-${file.name}-${file.size}-${Math.random().toString(36).substring(2, 9)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
    }));
    setDetectionImages((prev) => [...prev, ...newItems]);
  }, []);

  const removeDetectionImage = useCallback((id: string) => {
    setDetectionImages((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  }, []);

  const clearDetectionImages = useCallback(() => {
    setDetectionImages((prev) => {
      prev.forEach((i) => URL.revokeObjectURL(i.previewUrl));
      return [];
    });
  }, []);

  const runDetection = useCallback(async (confThreshold = 0.25): Promise<boolean> => {
    setIsDetecting(true);
    setDetectionError(null);
    setDetectionResult(null);
    try {
      const files = detectionImages.map((i) => i.file);
      const response = await detectBatch(files, confThreshold);
      setDetectionResult(response);
      return response.success;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to communicate with detection service';
      setDetectionError(msg);
      return false;
    } finally {
      setIsDetecting(false);
    }
  }, [detectionImages]);

  const resetDetection = useCallback(() => {
    setDetectionResult(null);
    setDetectionError(null);
    clearDetectionImages();
  }, [clearDetectionImages]);

  return (
    <AnalysisContext.Provider
      value={{
        apiConnected,
        checkingHealth,
        inferenceAvailable: INFERENCE_AVAILABLE_FLAG,
        recheckHealth,
        detectionService,
        detectionHealth,
        inspectionMethod,
        setInspectionMethod,
        assessments,
        setAssessment,
        clearAssessments,
        activeAnalysis,
        uploadedImages,
        setUploadedImages,
        addImages,
        removeImage,
        clearImages,
        isAnalyzing,
        analysisError,
        runAnalysis,
        resetSession,
        detectionResult,
        detectionImages,
        setDetectionImages,
        addDetectionImages,
        removeDetectionImage,
        clearDetectionImages,
        isDetecting,
        detectionError,
        runDetection,
        resetDetection,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
};

export function useAnalysis(): AnalysisContextType {
  const context = useContext(AnalysisContext);
  if (!context) {
    throw new Error('useAnalysis must be used within an AnalysisProvider');
  }
  return context;
}
