import type { AnalyzeResponse, DetectHealthResponse, DetectResponse, HealthResponse } from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

/**
 * Checks the static health endpoint of the backend.
 * NOTE: /api/health returning status: "healthy" verifies HTTP connectivity only,
 * not model checkpoint readiness or inference availability.
 */
export async function checkBackendHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Health check failed with status: ${response.status}`);
  }

  return response.json();
}

/**
 * Submits batch context and images to POST /api/analyze using multipart/form-data.
 * NOTE: The browser automatically sets Content-Type with boundary for FormData.
 * Never set Content-Type header manually here.
 */
export async function analyzeProduceBatch(formData: FormData): Promise<AnalyzeResponse> {
  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    let errorMessage = `Server error ${response.status}: ${response.statusText}`;
    try {
      const parsed = JSON.parse(errorBody);
      if (parsed.message) errorMessage = parsed.message;
      else if (parsed.detail)
        errorMessage = typeof parsed.detail === 'string' ? parsed.detail : JSON.stringify(parsed.detail);
    } catch {
      // Keep fallback
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * Checks whether the Roboflow detection service is configured (API key present).
 * GET /api/detect/health
 * Does NOT perform inference.
 */
export async function checkDetectionHealth(): Promise<DetectHealthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/detect/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Detection health check failed: ${response.status}`);
  }

  return response.json();
}

/**
 * Submits images to POST /api/detect.
 * Returns bounding boxes, labels, and confidence values per image.
 * Returns inference_available: false when ROBOFLOW_API_KEY is not configured.
 */
export async function detectBatch(images: File[], confThreshold = 0.25): Promise<DetectResponse> {
  const formData = new FormData();
  images.forEach((file) => formData.append('images', file));
  formData.append('conf_threshold', String(confThreshold));

  const response = await fetch(`${API_BASE_URL}/api/detect`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    let errorMessage = `Server error ${response.status}: ${response.statusText}`;
    try {
      const parsed = JSON.parse(errorBody);
      if (parsed.message) errorMessage = parsed.message;
      else if (parsed.detail)
        errorMessage = typeof parsed.detail === 'string' ? parsed.detail : JSON.stringify(parsed.detail);
    } catch {
      // Keep fallback
    }
    throw new Error(errorMessage);
  }

  return response.json();
}
