import React from 'react';
import { Link } from 'react-router';
import { Camera, Eye, ShieldAlert, ListOrdered, Recycle, PlayCircle, ScanSearch, ArrowRight } from 'lucide-react';
import { useAnalysis } from '../context/AnalysisContext';
import { ServiceStatusBadge } from '../components/layout/ServiceStatusBadge';
import { ConditionChip } from '../components/shared/ConditionChip';
import { CHILI_CLASSES } from '../types/api';

const FLOW = [
  {
    icon: Camera,
    step: 'See',
    title: 'Condition',
    body: 'Photograph or upload chili. Each image gets a visible condition — damaged, dried, ripe, old or unripe — from AI suggestions or your own inspection.',
  },
  {
    icon: ShieldAlert,
    step: 'Understand & predict',
    title: 'Risk',
    body: 'Batch context (days since harvest, storage, humidity) is combined with the condition mix by a rule-based risk engine.',
  },
  {
    icon: ListOrdered,
    step: 'Prioritise',
    title: 'Priority',
    body: 'Findings highlight which part of the batch needs attention first, and why each risk factor was raised.',
  },
  {
    icon: Recycle,
    step: 'Act',
    title: 'Action',
    body: 'Handling options — sell sooner, store, process, or recover — for you to consider. CircuLens supports the decision; you make it.',
  },
];

export const OverviewPage: React.FC = () => {
  const { activeAnalysis } = useAnalysis();

  return (
    <div className="cl-page">
      {/* Editorial header */}
      <header style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 820 }}>
        <span className="cl-eyebrow">Chili post-harvest decision support</span>
        <h1 className="cl-title">CircuLens Chili Quality Overview</h1>
        <p className="cl-lede">
          CircuLens helps farmers and handlers reduce post-harvest chili loss. It records the visible condition of a
          batch, estimates handling risk from that condition and its context, and suggests ways to keep the batch’s
          value — through earlier sale, better storage, processing or recovery.
        </p>
      </header>

      {/* Hero action */}
      <section className="cl-hero">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 640 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="cl-chip cl-chip-dark">MVP · Chili only</span>
            <span className="cl-chip cl-chip-dark">AI assists · you decide</span>
          </div>
          <h2 style={{ fontSize: 26, lineHeight: '34px' }}>Inspect a chili batch</h2>
          <p style={{ fontSize: 15, lineHeight: '24px' }}>
            Add images from your device or camera, record each chili’s condition, enter the batch context, and review
            everything before it is analysed.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
            <Link to="/analyze" className="cl-btn cl-btn-light">
              <PlayCircle size={17} /> Start Batch Analysis
            </Link>
            <Link
              to="/detect"
              className="cl-btn"
              style={{ background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.2)' }}
            >
              <ScanSearch size={17} /> Open Object Detection
            </Link>
          </div>
        </div>
      </section>

      {/* Condition → Risk → Priority → Action */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <h2 className="cl-section-title">How an inspection flows</h2>
          <span style={{ fontSize: 13, color: 'var(--color-muted)' }}>Condition → Risk → Priority → Action</span>
        </div>
        <ol className="cl-grid-4" style={{ listStyle: 'none' }}>
          {FLOW.map(({ icon: Icon, step, title, body }, i) => (
            <li key={title} className="cl-card cl-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span
                  style={{
                    width: 36, height: 36, borderRadius: 'var(--radius-sm)', display: 'inline-flex',
                    alignItems: 'center', justifyContent: 'center',
                    background: 'var(--color-surface)', color: 'var(--color-forest)',
                  }}
                >
                  <Icon size={18} />
                </span>
                <span className="cl-label" style={{ color: 'var(--color-sage)' }}>0{i + 1}</span>
              </div>
              <span className="cl-label" style={{ color: 'var(--color-secondary)' }}>{step}</span>
              <h3 style={{ fontSize: 19 }}>{title}</h3>
              <p style={{ fontSize: 13.5, lineHeight: '21px', color: 'var(--color-muted)' }}>{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="cl-grid-main">
        {/* Current session */}
        <section className="cl-card">
          <div className="cl-card-header">
            <h2 className="cl-section-title">Current session</h2>
            <span className="cl-chip">Not stored after reload</span>
          </div>
          <div className="cl-card-pad">
            {activeAnalysis ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', fontSize: 14 }}>
                  <div>
                    <div className="cl-label">Images</div>
                    <strong className="tabular-numbers">{activeAnalysis.batch.image_count}</strong>
                  </div>
                  <div>
                    <div className="cl-label">Dominant condition</div>
                    <strong style={{ textTransform: 'capitalize' }}>{activeAnalysis.analysis.quality}</strong>
                  </div>
                  <div>
                    <div className="cl-label">Risk level (rule-based)</div>
                    <strong style={{ textTransform: 'capitalize' }}>{activeAnalysis.analysis.risk_level}</strong>
                  </div>
                </div>
                <Link to="/results" className="cl-btn cl-btn-secondary" style={{ alignSelf: 'flex-start' }}>
                  View results <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
                <p style={{ fontSize: 14, color: 'var(--color-muted)' }}>
                  No batch has been analysed in this session. CircuLens does not keep a history yet, so past batches
                  are not listed here.
                </p>
                <Link to="/analyze" className="cl-btn cl-btn-primary">
                  <Eye size={16} /> Inspect a batch
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Status + classes */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <ServiceStatusBadge />
          <div className="cl-card cl-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="cl-label">Condition classes</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {CHILI_CLASSES.map((c) => (
                <ConditionChip key={c} condition={c} />
              ))}
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>
              The five classes used by the CVAT dataset and the detection model.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
