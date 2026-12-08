import React from 'react';
import { Link } from 'react-router';
import { useAnalysis } from '../context/AnalysisContext';
import { EmptyState } from '../components/shared/EmptyState';
import { ProvenanceBadge } from '../components/shared/ProvenanceBadge';
import { ShieldAlert, AlertTriangle, ArrowRight } from 'lucide-react';

export const RiskAssessmentPage: React.FC = () => {
  const { activeAnalysis } = useAnalysis();

  if (!activeAnalysis) {
    return (
      <EmptyState
        title="No Active Risk Assessment"
        description="Run a chili batch analysis to evaluate batch risk levels, environmental risk factors, and estimated at-risk quantities."
        actionText="Go to Batch Analysis"
        actionLink="/analyze"
      />
    );
  }

  const { batch, analysis } = activeAnalysis;

  const getRiskLevelBadge = (level: string) => {
    switch (level) {
      case 'high':
        return { bg: '#FFF1EE', text: '#A63D24', border: '#FFB4A4', label: 'High Risk' };
      case 'moderate':
        return { bg: '#FDF7F2', text: '#A63D24', border: '#C1C8C1', label: 'Moderate Risk' };
      case 'low':
        return { bg: '#E6F0E8', text: '#123524', border: '#727973', label: 'Low Risk' };
      default:
        return { bg: '#FFFFFF', text: '#151D19', border: '#C1C8C1', label: level };
    }
  };

  const badge = getRiskLevelBadge(analysis.risk_level);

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
              Risk Engine
            </span>
            <ProvenanceBadge kind="calculated" customText="Calculated by backend rules" />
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
            Batch Risk Assessment
          </h1>

          <p style={{ fontSize: '14px', color: 'var(--color-muted)', margin: 0 }}>
            Analytical evaluation of batch deterioration risk, environmental storage factors, and estimated loss quantity.
          </p>
        </div>

        <Link
          to="/circular"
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
          <span>View Circular Options</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Primary Risk Metrics Grid */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        {/* Risk Level Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--color-line)',
            borderRadius: '6px',
            padding: '22px',
            boxShadow: 'var(--shadow-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase' }}>
              Contextual Risk Level
            </span>
            <ShieldAlert size={16} color="var(--color-forest)" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
            <span
              style={{
                backgroundColor: badge.bg,
                color: badge.text,
                border: `1px solid ${badge.border}`,
                borderRadius: '4px',
                padding: '4px 12px',
                fontSize: '18px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
              }}
            >
              {badge.label}
            </span>
          </div>
          <p style={{ fontSize: '11.5px', color: 'var(--color-muted)', margin: '10px 0 0 0', lineHeight: '1.4' }}>
            High: ≥60 pts | Moderate: 30–59 pts | Low: &lt;30 pts. Always indicated with explicit text label.
          </p>
        </div>

        {/* Calculated Risk Score */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--color-line)',
            borderRadius: '6px',
            padding: '22px',
            boxShadow: 'var(--shadow-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase' }}>
              Calculated Risk Score
            </span>
            <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>0–100 index</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-ink)' }} className="tabular-numbers">
            {analysis.risk_score}{' '}
            <span style={{ fontSize: '14px', color: 'var(--color-muted)', fontWeight: 400 }}>/ 100</span>
          </div>
          <p style={{ fontSize: '11.5px', color: 'var(--color-muted)', margin: '10px 0 0 0', lineHeight: '1.4' }}>
            Derived from 70% visual deterioration weight + environmental context adjustments.
          </p>
        </div>

        {/* Visual Quality Score */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--color-line)',
            borderRadius: '6px',
            padding: '22px',
            boxShadow: 'var(--shadow-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase' }}>
              Visual Quality Score
            </span>
            <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>0–100 index</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-ink)' }} className="tabular-numbers">
            {analysis.quality_score}{' '}
            <span style={{ fontSize: '14px', color: 'var(--color-muted)', fontWeight: 400 }}>/ 100</span>
          </div>
          <p style={{ fontSize: '11.5px', color: 'var(--color-muted)', margin: '10px 0 0 0', lineHeight: '1.4' }}>
            Base quality index reflecting sample visual deterioration without context adjustments.
          </p>
        </div>

        {/* Estimated At-Risk Quantity */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--color-line)',
            borderRadius: '6px',
            padding: '22px',
            boxShadow: 'var(--shadow-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase' }}>
              Estimated At-Risk Quantity
            </span>
            <AlertTriangle size={15} color="var(--color-clay)" />
          </div>
          <div style={{ fontSize: '24px', fontWeight: 600, color: '#A63D24' }} className="tabular-numbers">
            {analysis.estimated_at_risk_kg.min.toFixed(1)} – {analysis.estimated_at_risk_kg.max.toFixed(1)} kg
          </div>
          <p style={{ fontSize: '11px', color: '#414843', margin: '8px 0 0 0', lineHeight: '1.4' }}>
            <strong>Unit caveat:</strong> The request quantity was entered as {batch.quantity} (unvalidated unit).
            The backend engine computes this 80%–100% range labeled as kilograms (kg).
          </p>
        </div>
      </section>

      {/* Identified Risk Factors */}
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
              Identified Risk Factors
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '2px 0 0 0' }}>
              Specific causal factors identified by the backend risk engine
            </p>
          </div>
          <ProvenanceBadge kind="calculated" customText="Rule Engine Telemetry" />
        </div>

        {analysis.risk_factors.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {analysis.risk_factors.map((factor, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '12px 14px',
                  backgroundColor: '#FFF1EE',
                  border: '1px solid #FFB4A4',
                  borderRadius: '4px',
                  fontSize: '13px',
                  color: '#151D19',
                }}
              >
                <AlertTriangle size={15} color="#A63D24" style={{ marginTop: '2px', flexShrink: 0 }} />
                <div style={{ lineHeight: '1.4' }}>{factor}</div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: '16px',
              backgroundColor: '#E6F0E8',
              border: '1px solid #727973',
              borderRadius: '4px',
              fontSize: '13px',
              color: 'var(--color-forest)',
            }}
          >
            No adverse risk factors identified for this batch. Quality condition is stable under reported storage conditions.
          </div>
        )}
      </section>

      {/* Transparent Calculation Breakdown */}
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
              Risk Engine Mechanics & Transparency
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '2px 0 0 0' }}>
              How the backend computed this risk assessment without black-box generative AI
            </p>
          </div>
          <ProvenanceBadge kind="calculated" customText="Deterministic Logic" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '14px', backgroundColor: '#ECF6EE', borderRadius: '4px', border: '1px solid var(--color-line)' }}>
            <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-ink)', margin: '0 0 6px 0' }}>
              1. Visual Deterioration Weight (70% Max)
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0, lineHeight: '1.4' }}>
              Samples classified as damaged, dried, or old form the baseline deterioration ratio.
              Multiplied by 70 to constitute the visual risk score component.
            </p>
          </div>

          <div style={{ padding: '14px', backgroundColor: '#ECF6EE', borderRadius: '4px', border: '1px solid var(--color-line)' }}>
            <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-ink)', margin: '0 0 6px 0' }}>
              2. Environmental Temperature Adjustment
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0, lineHeight: '1.4' }}>
              Temperature ≥30°C adds +20 points. Temperature ≥27°C adds +10 points. Low temperature ≤10°C adds +3 points.
            </p>
          </div>

          <div style={{ padding: '14px', backgroundColor: '#ECF6EE', borderRadius: '4px', border: '1px solid var(--color-line)' }}>
            <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-ink)', margin: '0 0 6px 0' }}>
              3. Humidity & Age Adjustments
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0, lineHeight: '1.4' }}>
              High humidity adds +10 points; low humidity adds +5 points. Harvest age 5–7 or 7+ days adds +10 points; 3–4 days adds +5 points.
            </p>
          </div>

          <div style={{ padding: '14px', backgroundColor: '#ECF6EE', borderRadius: '4px', border: '1px solid var(--color-line)' }}>
            <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-ink)', margin: '0 0 6px 0' }}>
              4. At-Risk Quantity Estimation
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0, lineHeight: '1.4' }}>
              Baseline quantity is multiplied by deterioration ratio, adjusted by 1.10 (high risk) or 1.05 (moderate risk),
              capped at total quantity, and reported as an 80% to 100% bracket.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
