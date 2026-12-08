import React, { useMemo, useState } from 'react';
import { Sparkles, PenLine, ScanSearch, Loader2, AlertTriangle, Info } from 'lucide-react';
import { useAnalysis } from '../context/AnalysisContext';
import { detectBatch } from '../services/api';
import { BatchContextForm } from '../components/forms/BatchContextForm';
import { ImageDropzone } from '../components/upload/ImageDropzone';
import { CameraCapture } from '../components/upload/CameraCapture';
import BboxCanvas from '../components/results/BboxCanvas';
import { ConditionChip, SourceChip, CONDITION_COPY } from '../components/shared/ConditionChip';
import {
  CHILI_CLASSES,
  type BatchImageFile,
  type Detection,
  type ImageAssessment,
  type ProduceQualityClass,
} from '../types/api';

type DetectRun =
  | { state: 'idle' }
  | { state: 'running' }
  | { state: 'done'; imageCount: number }
  | { state: 'unavailable'; message: string }
  | { state: 'error'; message: string };

/** Highest-confidence detection whose label is one of the five dataset classes. */
function topDetection(dets: Detection[] | undefined): Detection | null {
  if (!dets || dets.length === 0) return null;
  const valid = dets.filter((d) => CHILI_CLASSES.includes(d.label));
  if (valid.length === 0) return null;
  return valid.reduce((a, b) => (b.confidence > a.confidence ? b : a));
}

/* ------------------------------------------------------------------ */

interface InspectionRowProps {
  image: BatchImageFile;
  assessment: ImageAssessment | undefined;
  showDetections: boolean;
  onLabel: (label: ProduceQualityClass | null) => void;
  onNotes: (notes: string) => void;
}

const InspectionRow: React.FC<InspectionRowProps> = ({ image, assessment, showDetections, onLabel, onNotes }) => {
  const dets = assessment?.detections;
  const aiTop = topDetection(dets);
  const unknownLabels = (dets ?? []).filter((d) => !CHILI_CLASSES.includes(d.label));

  return (
    <div
      className="cl-card cl-inspect-row"
    >
      <div style={{ background: 'var(--color-surface-low)', padding: 10, borderRight: '1px solid var(--color-line-light)' }}>
        {showDetections && dets ? (
          <BboxCanvas imageFile={image.file} detections={dets} />
        ) : (
          <img
            src={image.previewUrl}
            alt={image.name}
            style={{ width: '100%', display: 'block', borderRadius: 'var(--radius-sm)', objectFit: 'cover', aspectRatio: '4 / 3' }}
          />
        )}
      </div>

      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
            {image.name}
          </span>
          <ConditionChip condition={assessment?.label ?? null} />
          {assessment?.label && <SourceChip source={assessment.source} />}
        </div>

        {showDetections && dets && (
          <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>
            {dets.length === 0 ? (
              <span>
                <strong>0 objects returned.</strong> The service answered without detections. This does not confirm the
                image is empty — choose the condition manually.
              </span>
            ) : (
              <ul style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {dets.map((d, i) => (
                  <li key={i} className="cl-chip" style={{ textTransform: 'none' }}>
                    <span className="cl-dot" style={{ background: `var(--cond-${d.label}, var(--color-ink))` }} />
                    {d.label} · {(d.confidence * 100).toFixed(1)}%
                  </li>
                ))}
              </ul>
            )}
            {unknownLabels.length > 0 && (
              <p style={{ color: 'var(--color-clay)', marginTop: 6 }}>
                {unknownLabels.length} detection(s) have labels outside the five dataset classes and were ignored.
              </p>
            )}
          </div>
        )}

        <div className="cl-inspect-fields">
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="cl-label">{showDetections ? 'Condition (correct if needed)' : 'Condition'}</span>
            <select
              className="cl-select"
              value={assessment?.label ?? ''}
              onChange={(e) => onLabel((e.target.value || null) as ProduceQualityClass | null)}
            >
              <option value="">— Select —</option>
              {CHILI_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {CONDITION_COPY[c].label}
                  {aiTop?.label === c ? ' (AI suggestion)' : ''}
                </option>
              ))}
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="cl-label">Notes (optional)</span>
            <input
              className="cl-input"
              value={assessment?.notes ?? ''}
              onChange={(e) => onNotes(e.target.value)}
              placeholder="e.g. soft spots near stem"
            />
          </label>
        </div>
        {assessment?.label && (
          <p style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>{CONDITION_COPY[assessment.label].hint}</p>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */

export const BatchAnalysisPage: React.FC = () => {
  const {
    uploadedImages,
    addImages,
    inspectionMethod,
    setInspectionMethod,
    assessments,
    setAssessment,
    detectionService,
  } = useAnalysis();
  const [run, setRun] = useState<DetectRun>({ state: 'idle' });

  const aiMode = inspectionMethod === 'ai';
  const assessed = uploadedImages.filter((i) => assessments[i.id]?.label).length;

  const summary = useMemo(() => {
    const counts = Object.fromEntries(CHILI_CLASSES.map((c) => [c, 0])) as Record<ProduceQualityClass, number>;
    const sources = { ai: 0, ai_corrected: 0, manual: 0 };
    uploadedImages.forEach((img) => {
      const a = assessments[img.id];
      if (a?.label) {
        counts[a.label] += 1;
        sources[a.source] += 1;
      }
    });
    return { counts, sources };
  }, [uploadedImages, assessments]);

  const runAI = async () => {
    if (uploadedImages.length === 0) return;
    setRun({ state: 'running' });
    try {
      const res = await detectBatch(uploadedImages.map((i) => i.file));
      if (!res.success) {
        setRun(
          res.inference_available
            ? { state: 'error', message: res.message || 'Detection failed.' }
            : { state: 'unavailable', message: res.message || 'Detection service is not configured.' }
        );
        return;
      }
      // Results are returned in upload order; match by index, not filename.
      uploadedImages.forEach((img, idx) => {
        const dets = res.predictions[idx]?.detections ?? [];
        const top = topDetection(dets);
        const existing = assessments[img.id];
        const keepManual = existing?.label && existing.source !== 'ai';
        setAssessment(img.id, {
          filename: img.name,
          detections: dets,
          ...(keepManual ? {} : { label: top?.label ?? null, source: 'ai' as const }),
        });
      });
      setRun({ state: 'done', imageCount: res.predictions.length });
    } catch (err) {
      setRun({ state: 'error', message: err instanceof Error ? err.message : 'Detection request failed.' });
    }
  };

  const handleLabel = (img: BatchImageFile, label: ProduceQualityClass | null) => {
    const a = assessments[img.id];
    const aiTop = topDetection(a?.detections);
    let source: ImageAssessment['source'] = 'manual';
    if (aiTop) source = label === aiTop.label ? 'ai' : 'ai_corrected';
    setAssessment(img.id, { filename: img.name, label, source });
  };

  const stepState = (n: number) => {
    const done = [uploadedImages.length > 0, assessed > 0 && assessed === uploadedImages.length, false][n - 1];
    if (done) return 'done';
    const firstOpen = uploadedImages.length === 0 ? 1 : assessed < uploadedImages.length ? 2 : 3;
    return n === firstOpen ? 'active' : 'idle';
  };

  const detectionReady = detectionService === 'ready';

  return (
    <div className="cl-page">
      {/* Workspace header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="cl-eyebrow">Batch workspace · Chili only</span>
          <h1 className="cl-title">Batch Analysis</h1>
          <p className="cl-lede">
            Add chili images, record each one’s visible condition — with AI suggestions or by hand — then add batch
            context and review before the batch is sent for classification and risk scoring.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
          <span className="cl-label">Inspection method</span>
          <div className="cl-segmented" role="group" aria-label="Inspection method">
            <button type="button" aria-pressed={aiMode} onClick={() => setInspectionMethod('ai')}>
              <Sparkles size={15} /> A · AI-assisted
            </button>
            <button type="button" aria-pressed={!aiMode} onClick={() => setInspectionMethod('manual')}>
              <PenLine size={15} /> B · Manual
            </button>
          </div>
        </div>
      </header>

      <ol className="cl-steps" aria-label="Progress">
        {['Intake images', 'Inspect condition', 'Context & review'].map((t, i) => (
          <li key={t} className="cl-step" data-state={stepState(i + 1)}>
            <span className="cl-step-num">{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>

      <div className="cl-grid-main">
        {/* LEFT: intake + inspection */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
          <section className="cl-card">
            <div className="cl-card-header">
              <h2 className="cl-section-title">1 · Intake tray</h2>
              <span style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>
                {uploadedImages.length} image{uploadedImages.length === 1 ? '' : 's'} in batch
              </span>
            </div>
            <div className="cl-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <ImageDropzone />
              <CameraCapture onCapture={(f) => addImages([f])} label="Capture with camera" />
            </div>
          </section>

          <section className="cl-card">
            <div className="cl-card-header">
              <h2 className="cl-section-title">2 · Inspect condition</h2>
              <span style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>
                {assessed}/{uploadedImages.length} assessed
              </span>
            </div>
            <div className="cl-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {aiMode && (
                <>
                  {!detectionReady && (
                    <div className="cl-notice cl-notice-warn" role="status">
                      <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>
                        {detectionService === 'checking'
                          ? 'Checking the detection service…'
                          : detectionService === 'not_configured'
                            ? 'AI detection is not configured on the backend (no Roboflow API key). Integration pending — use manual inspection.'
                            : 'The detection service could not be reached. Use manual inspection or retry from the status panel.'}
                      </span>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="cl-btn cl-btn-primary"
                      onClick={runAI}
                      disabled={!detectionReady || uploadedImages.length === 0 || run.state === 'running'}
                    >
                      {run.state === 'running' ? <Loader2 size={16} className="animate-spin" /> : <ScanSearch size={16} />}
                      {run.state === 'running' ? 'Requesting detections…' : `Run AI detection on ${uploadedImages.length} image(s)`}
                    </button>
                    <span style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>
                      Suggestions only — you confirm or correct every label.
                    </span>
                  </div>
                  {run.state === 'unavailable' && <div className="cl-notice cl-notice-warn">{run.message}</div>}
                  {run.state === 'error' && (
                    <div className="cl-notice cl-notice-error" role="alert">
                      Inference failed: {run.message}
                    </div>
                  )}
                  {run.state === 'done' && (
                    <div className="cl-notice">
                      <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>
                        Detection returned for {run.imageCount} image(s). The backend currently reports per-image
                        failures as zero detections, so treat “0 objects” as unconfirmed.
                      </span>
                    </div>
                  )}
                </>
              )}

              {uploadedImages.length === 0 ? (
                <p style={{ fontSize: 14, color: 'var(--color-muted)' }}>Add images in step 1 to start inspecting.</p>
              ) : (
                uploadedImages.map((img) => (
                  <InspectionRow
                    key={img.id}
                    image={img}
                    assessment={assessments[img.id]}
                    showDetections={aiMode}
                    onLabel={(l) => handleLabel(img, l)}
                    onNotes={(n) => setAssessment(img.id, { filename: img.name, notes: n })}
                  />
                ))
              )}
            </div>
          </section>
        </div>

        {/* RIGHT: live review summary */}
        <aside className="cl-card" style={{ position: 'sticky', top: 24 }}>
          <div className="cl-card-header">
            <h2 className="cl-section-title">Batch review</h2>
          </div>
          <div className="cl-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <span className="cl-label">Recorded conditions</span>
              <ul style={{ listStyle: 'none', marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {CHILI_CLASSES.map((c) => (
                  <li key={c} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                    <ConditionChip condition={c} />
                    <span className="tabular-numbers" style={{ fontWeight: 700 }}>{summary.counts[c]}</span>
                  </li>
                ))}
                <li style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                  <ConditionChip condition={null} />
                  <span className="tabular-numbers" style={{ fontWeight: 700 }}>{uploadedImages.length - assessed}</span>
                </li>
              </ul>
            </div>
            <div>
              <span className="cl-label">Label source</span>
              <p style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 6 }}>
                AI {summary.sources.ai} · Corrected {summary.sources.ai_corrected} · Manual {summary.sources.manual}
              </p>
            </div>
            <div className="cl-notice" style={{ fontSize: 12.5 }}>
              <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Recorded labels stay in this browser session and appear on Analysis Results. The current
                <code style={{ fontFamily: 'var(--font-mono)' }}> /api/analyze </code>
                contract does not accept them, so the backend classifier assesses the images independently.
              </span>
            </div>
          </div>
        </aside>
      </div>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 className="cl-section-title">3 · Batch context &amp; review</h2>
        <BatchContextForm hideDropzone />
      </section>
    </div>
  );
};
