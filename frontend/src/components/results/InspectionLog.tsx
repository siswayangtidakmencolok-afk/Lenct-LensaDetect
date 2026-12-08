import React from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { ConditionChip, SourceChip } from '../shared/ConditionChip';

/**
 * Per-image labels recorded on the Batch Analysis page (AI suggestion, AI corrected,
 * or manual). Kept client-side and shown separately from the backend classifier output.
 */
export const InspectionLog: React.FC = () => {
  const { uploadedImages, assessments } = useAnalysis();
  const rows = uploadedImages.map((img) => ({ img, a: assessments[img.id] }));
  const recorded = rows.filter((r) => r.a?.label);

  if (recorded.length === 0) return null;

  return (
    <section className="cl-card">
      <div className="cl-card-header">
        <h2 className="cl-section-title">Inspection log</h2>
        <span className="cl-chip">Recorded in this session · not sent to backend</span>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ textAlign: 'left' }}>
              {['Image', 'Condition', 'Source', 'AI top result', 'Notes'].map((h) => (
                <th key={h} className="cl-label" style={{ padding: '10px 16px', borderBottom: '1px solid var(--color-line-light)' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ img, a }) => {
              const top = a?.detections?.length
                ? a.detections.reduce((x, y) => (y.confidence > x.confidence ? y : x))
                : null;
              return (
                <tr key={img.id} style={{ borderBottom: '1px solid var(--color-line-light)' }}>
                  <td style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={img.previewUrl} alt="" width={40} height={40} style={{ objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                    <span style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{img.name}</span>
                  </td>
                  <td style={{ padding: '10px 16px' }}><ConditionChip condition={a?.label ?? null} /></td>
                  <td style={{ padding: '10px 16px' }}>{a?.label ? <SourceChip source={a.source} /> : '—'}</td>
                  <td style={{ padding: '10px 16px', color: 'var(--color-muted)' }} className="tabular-numbers">
                    {a?.detections === undefined
                      ? 'Not run'
                      : top
                        ? `${top.label} · ${(top.confidence * 100).toFixed(1)}% (${a.detections.length} obj.)`
                        : '0 objects returned'}
                  </td>
                  <td style={{ padding: '10px 16px', color: 'var(--color-muted)' }}>{a?.notes || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
