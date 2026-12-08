/**
 * DetectionPage — object detection with bounding box visualization.
 *
 * Route: /detect
 *
 * This page is fully separate from the BatchAnalysis + EfficientNet flow.
 * It calls POST /api/detect (YOLOv8) which is a different model and endpoint.
 *
 * When the detection model checkpoint is absent, the page shows a clear
 * "model not ready" state rather than fabricating results.
 */

import React, { useCallback } from 'react';
import { ScanSearch, Upload, AlertTriangle, CheckCircle2, Loader2, RotateCcw } from 'lucide-react';
import { useAnalysis } from '../context/AnalysisContext';
import { CameraCapture } from '../components/upload/CameraCapture';
import BboxCanvas from '../components/results/BboxCanvas';

// Label colors matching BboxCanvas
const LABEL_PILL_COLORS: Record<string, { bg: string; fg: string }> = {
  ripe:    { bg: '#B2EDC7', fg: '#123524' },
  unripe:  { bg: '#E6F0E8', fg: '#366D4F' },
  damaged: { bg: '#F0E0D6', fg: '#5C1A0B' },
  old:     { bg: '#DBE5DD', fg: '#414843' },
  dried:   { bg: '#F5EAD9', fg: '#7A5820' },
};

function LabelPill({ label, confidence }: { label: string; confidence: number }) {
  const colors = LABEL_PILL_COLORS[label.toLowerCase()] ?? { bg: '#DBE5DD', fg: '#151D19' };
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        fontSize: '12px',
        fontWeight: 600,
        backgroundColor: colors.bg,
        color: colors.fg,
        padding: '2px 8px',
        borderRadius: '3px',
        textTransform: 'capitalize',
      }}
    >
      {label}
      <span style={{ fontWeight: 400, opacity: 0.8 }}>
        {Math.round(confidence * 100)}%
      </span>
    </span>
  );
}

export const DetectionPage: React.FC = () => {
  const {
    detectionImages,
    addDetectionImages,
    removeDetectionImage,
    clearDetectionImages,
    isDetecting,
    detectionError,
    detectionResult,
    runDetection,
    resetDetection,
    detectionService,
    detectionHealth,
  } = useAnalysis();

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files).filter((f) =>
        f.type.startsWith('image/')
      );
      if (files.length > 0) addDetectionImages(files);
    },
    [addDetectionImages]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []).filter((f) =>
        f.type.startsWith('image/')
      );
      if (files.length > 0) addDetectionImages(files);
      e.target.value = '';
    },
    [addDetectionImages]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault();

  const hasImages  = detectionImages.length > 0;
  const hasResults = detectionResult !== null;

  // Find the matching BatchImageFile for a filename
  function getFileForFilename(filename: string) {
    return detectionImages.find(
      (img) => img.file.name === filename || img.name === filename
    );
  }

  return (
    <div className="cl-page" style={{ maxWidth: 1100 }}>
      {/* Page header */}
      <header style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="cl-eyebrow">Detection workspace · Chili only</span>
        <h1 className="cl-title">Object Detection</h1>
        <p className="cl-lede">
          Capture or upload chili images to locate individual chilies and see each one’s detected condition, with
          bounding boxes and confidence exactly as returned by the detection service.
        </p>
        <div className="cl-notice" style={{ marginTop: 6 }}>
          <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            Service: Roboflow Workflow <code>{detectionHealth?.workflow_id ?? 'circu-hno8b'}</code> in workspace{' '}
            <code>{detectionHealth?.workspace ?? 'fhazwan-athar-ramadhan'}</code> —{' '}
            {detectionService === 'ready'
              ? 'API key configured. The model behind this workflow has not yet been verified to return predictions.'
              : detectionService === 'not_configured'
                ? 'not configured (ROBOFLOW_API_KEY missing on the backend).'
                : detectionService === 'checking'
                  ? 'checking…'
                  : 'backend unreachable.'}
          </span>
        </div>
      </header>

      {/* Upload area */}
      <div style={{ marginBottom: '24px' }}>
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          style={{
            border: '2px dashed var(--color-line)',
            borderRadius: '6px',
            padding: '32px',
            textAlign: 'center',
            backgroundColor: '#F2FCF4',
            cursor: 'pointer',
            transition: 'border-color 150ms ease',
          }}
          onClick={() => document.getElementById('detect-file-input')?.click()}
        >
          <Upload size={24} color="var(--color-sage)" style={{ marginBottom: '8px' }} />
          <p style={{ fontSize: '14px', color: 'var(--color-ink)', margin: '0 0 4px 0', fontWeight: 500 }}>
            Drop images here or click to browse
          </p>
          <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0 }}>
            JPG, PNG — multiple images supported
          </p>
          <input
            id="detect-file-input"
            type="file"
            accept="image/*"
            multiple
            style={{ display: 'none' }}
            onChange={handleFileInput}
          />
        </div>

        <div style={{ marginTop: 12 }}>
          <CameraCapture onCapture={(f) => addDetectionImages([f])} label="Capture with camera" />
        </div>

        {/* Image queue */}
        {hasImages && (
          <div style={{ marginTop: '12px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '8px',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-ink)' }}>
                {detectionImages.length} image{detectionImages.length !== 1 ? 's' : ''} queued
              </span>
              <button
                onClick={clearDetectionImages}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '12px',
                  color: 'var(--color-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <RotateCcw size={11} /> Clear all
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {detectionImages.map((img) => (
                <div
                  key={img.id}
                  style={{
                    position: 'relative',
                    width: '72px',
                    height: '72px',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    border: '1px solid var(--color-line)',
                  }}
                >
                  <img
                    src={img.previewUrl}
                    alt={img.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <button
                    onClick={() => removeDetectionImage(img.id)}
                    aria-label={`Remove ${img.name}`}
                    style={{
                      position: 'absolute',
                      top: '2px',
                      right: '2px',
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(37,43,39,0.75)',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#fff',
                      fontSize: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      lineHeight: 1,
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <button
          onClick={() => runDetection(0.25)}
          disabled={!hasImages || isDetecting}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: hasImages && !isDetecting ? 'var(--color-forest)' : 'var(--color-line)',
            color: hasImages && !isDetecting ? '#FFFFFF' : 'var(--color-muted)',
            border: 'none',
            borderRadius: '5px',
            padding: '10px 20px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: hasImages && !isDetecting ? 'pointer' : 'not-allowed',
            transition: 'background-color 150ms ease',
          }}
        >
          {isDetecting ? (
            <>
              <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />
              Running detection…
            </>
          ) : (
            <>
              <ScanSearch size={15} />
              Run Detection
            </>
          )}
        </button>

        {hasResults && (
          <button
            onClick={resetDetection}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'transparent',
              color: 'var(--color-muted)',
              border: '1px solid var(--color-line)',
              borderRadius: '5px',
              padding: '10px 16px',
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={13} />
            Reset
          </button>
        )}
      </div>

      {/* Error */}
      {detectionError && (
        <div
          style={{
            backgroundColor: '#FBF0EE',
            border: '1px solid #E8C5B8',
            borderRadius: '5px',
            padding: '12px 16px',
            marginBottom: '24px',
            fontSize: '13px',
            color: '#5C1A0B',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
          }}
        >
          <AlertTriangle size={15} style={{ marginTop: '1px', flexShrink: 0 }} />
          <div>
            <strong>Detection error:</strong> {detectionError}
          </div>
        </div>
      )}

      {/* Results */}
      {hasResults && detectionResult && (
        <div>
          {/* Inference unavailable */}
          {!detectionResult.inference_available && (
            <div
              style={{
                backgroundColor: '#FFFBEE',
                border: '1px solid #E8D5A8',
                borderRadius: '5px',
                padding: '16px 20px',
                marginBottom: '24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <AlertTriangle size={16} color="#B07A20" />
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#7A5820' }}>
                  Detection model not available
                </span>
              </div>
              <p style={{ fontSize: '13px', color: '#7A5820', margin: 0 }}>
                {detectionResult.message}
              </p>
              <p style={{ fontSize: '12px', color: '#9A7540', margin: '8px 0 0 0' }}>
                Ensure <code>ROBOFLOW_API_KEY</code> is configured in the backend environment.
                Workflow target: <code>fhazwan-athar-ramadhan/circu-hno8b</code>.
              </p>
            </div>
          )}

          {/* Service configured but the inference request failed */}
          {!detectionResult.success && detectionResult.inference_available && (
            <div className="cl-notice cl-notice-error" role="alert" style={{ marginBottom: 24 }}>
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Inference failed.</strong> {detectionResult.message}
              </span>
            </div>
          )}

          {/* Inference answered, but nothing was detected in any image */}
          {detectionResult.success &&
            detectionResult.predictions.length > 0 &&
            detectionResult.predictions.every((p) => p.detection_count === 0) && (
              <div className="cl-notice cl-notice-warn" style={{ marginBottom: 24 }}>
                <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>No chili detected.</strong> The request succeeded but returned zero objects for every image.
                  This can mean no chili is visible, the confidence threshold is too high, or the workflow produced no
                  model output. The backend does not yet tell these cases apart, so this is not a confirmed result.
                </span>
              </div>
            )}

          {/* Detection results per image */}
          {detectionResult.success && detectionResult.predictions && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '20px',
                }}
              >
                <CheckCircle2 size={16} color="var(--color-forest)" />
                <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-forest)' }}>
                  Response received — {detectionResult.predictions.length} image
                  {detectionResult.predictions.length !== 1 ? 's' : ''} processed
                </span>
                {/* Provenance badge */}
                <span
                  style={{
                    fontSize: '10px',
                    backgroundColor: '#E6F0E8',
                    color: '#366D4F',
                    padding: '2px 7px',
                    borderRadius: '3px',
                    fontWeight: 600,
                    border: '1px solid #C1C8C1',
                    marginLeft: '4px',
                  }}
                >
                  Roboflow Workflow · circu-hno8b
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                {detectionResult.predictions.map((pred, predIdx) => {
                  // Backend preserves upload order; fall back to filename only if counts differ.
                  const imgFile =
                    detectionResult.predictions.length === detectionImages.length
                      ? detectionImages[predIdx]
                      : getFileForFilename(pred.filename);
                  return (
                    <div
                      key={`${predIdx}-${pred.filename}`}
                      style={{
                        border: '1px solid var(--color-line)',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      {/* Image header */}
                      <div
                        style={{
                          padding: '12px 16px',
                          borderBottom: '1px solid var(--color-line-light)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '8px',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: 'var(--color-ink)',
                            fontFamily: 'monospace',
                          }}
                        >
                          {pred.filename}
                        </span>
                        <span
                          style={{
                            fontSize: '12px',
                            color: 'var(--color-muted)',
                          }}
                        >
                          {pred.detection_count} detection
                          {pred.detection_count !== 1 ? 's' : ''}
                        </span>
                      </div>

                      {/* Canvas + sidebar */}
                      <div
                        style={{
                          display: 'grid',
                          gap: 0,
                        }}
                        className={imgFile ? 'cl-detect-grid' : undefined}
                      >
                        {/* BboxCanvas */}
                        {imgFile ? (
                          <div style={{ padding: '16px', backgroundColor: '#F2FCF4' }}>
                            <BboxCanvas
                              imageFile={imgFile.file}
                              detections={pred.detections}
                            />
                          </div>
                        ) : (
                          <div
                            style={{
                              padding: '24px',
                              backgroundColor: '#F2FCF4',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'var(--color-muted)',
                              fontSize: '13px',
                            }}
                          >
                            Image file not available for overlay
                          </div>
                        )}

                        {/* Detection list */}
                        <div
                          style={{
                            borderLeft: '1px solid var(--color-line-light)',
                            padding: '16px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px',
                            overflowY: 'auto',
                            maxHeight: '400px',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '11px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                              fontWeight: 600,
                              color: 'var(--color-sage)',
                            }}
                          >
                            Detections
                          </span>

                          {pred.detections.length === 0 ? (
                            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0 }}>
                              No objects detected above confidence threshold.
                            </p>
                          ) : (
                            pred.detections.map((det, idx) => (
                              <div
                                key={idx}
                                style={{
                                  borderBottom: '1px solid var(--color-line-light)',
                                  paddingBottom: '8px',
                                }}
                              >
                                <LabelPill label={det.label} confidence={det.confidence} />
                                <div
                                  style={{
                                    marginTop: '4px',
                                    fontSize: '11px',
                                    color: 'var(--color-muted)',
                                    fontFamily: 'monospace',
                                  }}
                                >
                                  x={det.bbox[0].toFixed(0)} y={det.bbox[1].toFixed(0)}{' '}
                                  w={det.bbox[2].toFixed(0)} h={det.bbox[3].toFixed(0)}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!hasImages && !hasResults && !isDetecting && (
        <div
          style={{
            textAlign: 'center',
            padding: '48px 24px',
            color: 'var(--color-muted)',
          }}
        >
          <ScanSearch size={36} color="var(--color-line)" style={{ marginBottom: '12px' }} />
          <p style={{ fontSize: '14px', margin: 0 }}>
            Upload images above and run detection to see results here.
          </p>
        </div>
      )}
    </div>
  );
};

export default DetectionPage;
