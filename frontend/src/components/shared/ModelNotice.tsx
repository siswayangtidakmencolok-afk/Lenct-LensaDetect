import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';

interface ModelNoticeProps {
  compact?: boolean;
}

export const ModelNotice: React.FC<ModelNoticeProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <div
        role="alert"
        style={{
          backgroundColor: '#FFF1EE',
          border: '1px solid #FFB4A4',
          borderRadius: '4px',
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '12.5px',
          color: '#151D19',
        }}
      >
        <AlertTriangle size={15} color="#A63D24" style={{ flexShrink: 0 }} />
        <div>
          <strong style={{ color: '#A63D24', fontWeight: 600 }}>Inference unavailable:</strong> Expected checkpoint{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', backgroundColor: '#FFFFFF', padding: '1px 4px', borderRadius: '2px' }}>
            models/circulens_quality_efficientnet_b0_finetuned.pth
          </code>{' '}
          is absent. Submissions are disabled.
        </div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Model Availability Notice"
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #C1C8C1',
        borderLeft: '4px solid #A63D24',
        borderRadius: '4px',
        padding: '16px 20px',
        boxShadow: 'var(--shadow-subtle)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <div
          style={{
            backgroundColor: '#FFF1EE',
            color: '#A63D24',
            padding: '6px',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AlertTriangle size={18} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <h3
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '14px',
                fontWeight: 600,
                color: '#151D19',
                margin: 0,
              }}
            >
              Model inference is currently unavailable
            </h3>
            <span
              style={{
                backgroundColor: '#FFF1EE',
                color: '#A63D24',
                fontSize: '11px',
                fontWeight: 600,
                padding: '1px 6px',
                borderRadius: '3px',
                border: '1px solid #FFB4A4',
              }}
            >
              System Blocker
            </span>
          </div>

          <p style={{ fontSize: '13px', color: '#414843', lineHeight: '1.5', margin: '4px 0 10px 0' }}>
            The expected model checkpoint has not been found in this project environment. The backend image classification
            service requires the PyTorch weights at:
          </p>

          <div
            style={{
              backgroundColor: '#ECF6EE',
              border: '1px solid #C1C8C1',
              borderRadius: '3px',
              padding: '6px 10px',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              color: '#151D19',
              marginBottom: '10px',
              display: 'inline-block',
            }}
          >
            models/circulens_quality_efficientnet_b0_finetuned.pth
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '6px',
              fontSize: '12px',
              color: '#414843',
              lineHeight: '1.4',
            }}
          >
            <Info size={14} style={{ flexShrink: 0, marginTop: '2px', color: '#727973' }} />
            <span>
              You may explore batch form fields, upload image previews, and inspect interface workflows. Form submission remains blocked
              until the trained checkpoint is supplied.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
