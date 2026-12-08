import React from 'react';
import { RefreshCw } from 'lucide-react';
import { useAnalysis } from '../../context/AnalysisContext';

type Tone = 'ok' | 'warn' | 'off' | 'pending';

const TONE_COLOR: Record<Tone, string> = {
  ok: 'var(--color-secondary)',
  warn: 'var(--color-clay)',
  off: 'var(--color-error)',
  pending: 'var(--color-sage)',
};

function Row({ label, value, tone, title }: { label: string; value: string; tone: Tone; title?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }} title={title}>
      <span style={{ color: 'var(--color-muted)' }}>{label}</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, color: TONE_COLOR[tone] }}>
        <span className="cl-dot" style={{ background: TONE_COLOR[tone] }} />
        {value}
      </span>
    </div>
  );
}

/**
 * Honest service status. Every value comes from a real request except the
 * classifier row, which only reflects the VITE_INFERENCE_AVAILABLE build flag
 * (the backend has no classifier health endpoint yet).
 */
export const ServiceStatusBadge: React.FC = () => {
  const { apiConnected, checkingHealth, inferenceAvailable, recheckHealth, detectionService } = useAnalysis();

  const api: [string, Tone] = checkingHealth && apiConnected === null
    ? ['Checking…', 'pending']
    : apiConnected
      ? ['Connected', 'ok']
      : ['Unavailable', 'off'];

  const detection: [string, Tone] = {
    checking: ['Checking…', 'pending'] as [string, Tone],
    ready: ['Configured', 'ok'] as [string, Tone],
    not_configured: ['Not configured', 'warn'] as [string, Tone],
    unreachable: ['Unavailable', 'off'] as [string, Tone],
  }[detectionService];

  return (
    <div
      style={{
        padding: '12px 14px',
        background: 'var(--color-surface-low)',
        border: '1px solid var(--color-line)',
        borderRadius: 'var(--radius-sm)',
        fontSize: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span className="cl-label" style={{ fontSize: 10 }}>System status</span>
        <button
          onClick={() => recheckHealth()}
          title="Re-check services"
          aria-label="Re-check services"
          disabled={checkingHealth}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: 'var(--color-muted)', display: 'flex' }}
        >
          <RefreshCw size={12} className={checkingHealth ? 'animate-spin' : ''} />
        </button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <Row label="API" value={api[0]} tone={api[1]} />
        <Row
          label="AI detection"
          value={detection[0]}
          tone={detection[1]}
          title="From GET /api/detect/health. 'Configured' means an API key is set; it does not prove the model returns predictions."
        />
        <Row
          label="Classifier"
          value={inferenceAvailable ? 'Flag on' : 'Not verified'}
          tone={inferenceAvailable ? 'ok' : 'warn'}
          title="Reflects VITE_INFERENCE_AVAILABLE only. The backend has no classifier health endpoint."
        />
      </div>
    </div>
  );
};
