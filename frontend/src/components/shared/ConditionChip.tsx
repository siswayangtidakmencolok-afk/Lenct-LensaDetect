import React from 'react';
import type { AssessmentSource, ProduceQualityClass } from '../../types/api';

export const CONDITION_COPY: Record<ProduceQualityClass, { label: string; hint: string }> = {
  ripe: { label: 'Ripe', hint: 'Mature colour, firm — suitable for fresh sale.' },
  unripe: { label: 'Unripe', hint: 'Not yet fully coloured; may still ripen.' },
  old: { label: 'Old', hint: 'Past peak freshness; sell or process soon.' },
  dried: { label: 'Dried', hint: 'Visible moisture loss or wrinkling.' },
  damaged: { label: 'Damaged', hint: 'Visible defects, bruising, or rot.' },
};

export const ConditionChip: React.FC<{ condition: ProduceQualityClass | null }> = ({ condition }) => {
  if (!condition) {
    return <span className="cl-chip">Not assessed</span>;
  }
  return (
    <span className="cl-chip" style={{ color: `var(--cond-${condition})`, background: 'var(--color-white)' }}>
      <span className="cl-dot" style={{ background: `var(--cond-${condition})` }} />
      {CONDITION_COPY[condition].label}
    </span>
  );
};

const SOURCE_COPY: Record<AssessmentSource, { text: string; cls: string; title: string }> = {
  ai: { text: 'AI suggestion', cls: 'cl-chip-ok', title: 'Label taken from the top /api/detect result.' },
  ai_corrected: { text: 'AI · corrected', cls: 'cl-chip-warn', title: 'AI suggested a label; the user changed it.' },
  manual: { text: 'Manual', cls: '', title: 'Label chosen by the user.' },
};

export const SourceChip: React.FC<{ source: AssessmentSource }> = ({ source }) => (
  <span className={`cl-chip ${SOURCE_COPY[source].cls}`} title={SOURCE_COPY[source].title}>
    {SOURCE_COPY[source].text}
  </span>
);
