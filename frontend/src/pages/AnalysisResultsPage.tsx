import React from 'react';
import { Link } from 'react-router';
import { useAnalysis } from '../context/AnalysisContext';
import { EmptyState } from '../components/shared/EmptyState';
import { ProvenanceBadge } from '../components/shared/ProvenanceBadge';
import { PredictionItem } from '../components/results/PredictionItem';
import { DistributionBar } from '../components/results/DistributionBar';
import { ArrowRight, Layers, Award, Percent, AlertCircle, Printer } from 'lucide-react';
import { InspectionLog } from '../components/results/InspectionLog';

export const AnalysisResultsPage: React.FC = () => {
  const { activeAnalysis, uploadedImages } = useAnalysis();

  if (!activeAnalysis) {
    return (
      <div className="cl-page">
        <InspectionLog />
        <EmptyState
        title="No Active Analysis Results"
        description="Submit a chili batch for analysis to view image-level classifications, class distributions, and batch quality findings."
        actionText="Go to Batch Analysis"
        actionLink="/analyze"
        />
      </div>
    );
  }

  const { batch, analysis, distribution, distribution_percentage, findings, predictions } = activeAnalysis;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--color-forest)',
              }}
            >
              Batch Evaluation
            </span>
            <ProvenanceBadge kind="model" customText="Model Output" />
            <ProvenanceBadge kind="calculated" customText="Batch Calculations" />
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '32px',
              color: 'var(--color-ink)',
              margin: '0 0 6px 0',
              fontWeight: 500,
            }}
          >
            Analysis Results
          </h1>

          <p style={{ fontSize: '14px', color: 'var(--color-muted)', margin: 0 }}>
            Classification predictions from EfficientNet-B0 and aggregate quality distribution for batch{' '}
            <strong style={{ color: 'var(--color-ink)' }}>{batch.crop_type}</strong> ({batch.image_count} valid {batch.image_count === 1 ? 'image' : 'images'}).
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button type="button" className="cl-btn cl-btn-secondary cl-btn-sm" onClick={() => window.print()}>
            <Printer size={14} /> Print report
          </button>
          <Link
            to="/risk"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'var(--color-forest)',
              color: '#FFFFFF',
              textDecoration: 'none',
              fontSize: '13px',
              fontWeight: 600,
              padding: '8px 16px',
              borderRadius: '3px',
            }}
          >
            <span>Review Risk Assessment</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <InspectionLog />

      {/* Batch Metadata Ledger Bar */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '6px',
          padding: '14px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '24px',
          alignItems: 'center',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div>
          <span style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block' }}>Crop Type</span>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-ink)' }}>{batch.crop_type}</span>
        </div>
        <div>
          <span style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block' }}>Submitted Quantity</span>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-ink)' }} className="tabular-numbers">
            {batch.quantity} <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>(unspecified unit)</span>
          </span>
        </div>
        <div>
          <span style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block' }}>Harvest Age</span>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-ink)' }}>{batch.harvest_age} days</span>
        </div>
        {batch.storage_location && (
          <div>
            <span style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block' }}>Storage</span>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-ink)', textTransform: 'capitalize' }}>
              {batch.storage_location}
            </span>
          </div>
        )}
        {batch.temperature !== null && (
          <div>
            <span style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block' }}>Temperature</span>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-ink)' }} className="tabular-numbers">
              {batch.temperature}°C
            </span>
          </div>
        )}
        {batch.humidity && (
          <div>
            <span style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block' }}>Humidity</span>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-ink)', textTransform: 'capitalize' }}>
              {batch.humidity}
            </span>
          </div>
        )}
        <div>
          <span style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block' }}>Valid Samples</span>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-ink)' }} className="tabular-numbers">
            {batch.image_count}
          </span>
        </div>
      </section>

      {/* Aggregate Quality Summary Cards */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
        {/* Dominant Condition */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--color-line)',
            borderRadius: '6px',
            padding: '20px',
            boxShadow: 'var(--shadow-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase' }}>
              Batch Condition
            </span>
            <Layers size={16} color="var(--color-forest)" />
          </div>
          <div style={{ fontSize: '26px', fontWeight: 600, color: 'var(--color-ink)', textTransform: 'capitalize' }}>
            {analysis.quality}
          </div>
          <p style={{ fontSize: '11.5px', color: 'var(--color-muted)', margin: '6px 0 0 0', lineHeight: '1.4' }}>
            {analysis.quality === 'mixed'
              ? 'No single quality reached the 70% dominance threshold across samples.'
              : `At least 70% of batch samples were classified as ${analysis.quality}.`}
          </p>
        </div>

        {/* Quality Score */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--color-line)',
            borderRadius: '6px',
            padding: '20px',
            boxShadow: 'var(--shadow-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase' }}>
              Visual Quality Score
            </span>
            <Award size={16} color="var(--color-forest)" />
          </div>
          <div style={{ fontSize: '26px', fontWeight: 600, color: 'var(--color-ink)' }} className="tabular-numbers">
            {analysis.quality_score} <span style={{ fontSize: '14px', color: 'var(--color-muted)', fontWeight: 400 }}>/ 100</span>
          </div>
          <p style={{ fontSize: '11.5px', color: 'var(--color-muted)', margin: '6px 0 0 0', lineHeight: '1.4' }}>
            Calculated as 100 minus weighted deterioration penalties (damaged ×1.0, dried ×0.65, old ×0.45).
          </p>
        </div>

        {/* Average Confidence */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--color-line)',
            borderRadius: '6px',
            padding: '20px',
            boxShadow: 'var(--shadow-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase' }}>
              Average Softmax Score
            </span>
            <Percent size={16} color="var(--color-forest)" />
          </div>
          <div style={{ fontSize: '26px', fontWeight: 600, color: 'var(--color-ink)' }} className="tabular-numbers">
            {analysis.confidence.toFixed(1)}%
          </div>
          <p style={{ fontSize: '11.5px', color: 'var(--color-muted)', margin: '6px 0 0 0', lineHeight: '1.4' }}>
            Average maximum softmax output. This is model activation confidence, not calibrated accuracy probability.
          </p>
        </div>
      </section>

      {/* Class Distribution Breakdown */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '6px',
          padding: '24px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-ink)', margin: 0 }}>
              Quality Class Distribution
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '2px 0 0 0' }}>
              Sample counts and percentages across the five code-defined output classes
            </p>
          </div>
          <ProvenanceBadge kind="calculated" customText="Class Aggregation" />
        </div>

        <DistributionBar
          distribution={distribution}
          distributionPercentage={distribution_percentage}
          total={batch.image_count}
        />
      </section>

      {/* Findings Section */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '6px',
          padding: '24px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-ink)', margin: 0 }}>
              Batch Findings
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '2px 0 0 0' }}>
              Backend-generated summary statements based on observed quality distribution
            </p>
          </div>
          <ProvenanceBadge kind="calculated" customText="Generated Findings" />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {findings.map((f, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '10px 14px',
                backgroundColor: '#ECF6EE',
                borderRadius: '4px',
                fontSize: '13px',
                color: 'var(--color-ink)',
                border: '1px solid var(--color-line)',
              }}
            >
              <AlertCircle size={15} color="var(--color-sage)" style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>{f.message}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Per-Image Prediction Gallery */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '6px',
          padding: '24px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-ink)', margin: 0 }}>
              Per-Image Classification Outputs
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '2px 0 0 0' }}>
              Individual image predictions evaluated by EfficientNet-B0
            </p>
          </div>
          <ProvenanceBadge kind="model" customText="Model Output" />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '16px',
          }}
        >
          {predictions.map((p, idx) => (
            <PredictionItem
              key={`${p.filename}-${idx}`}
              prediction={p}
              uploadedImages={uploadedImages}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
