import React from 'react';
import type { DistributionMap, DistributionPercentageMap, ProduceQualityClass } from '../../types/api';

interface DistributionBarProps {
  distribution: DistributionMap;
  distributionPercentage: DistributionPercentageMap;
  total: number;
}

export const DistributionBar: React.FC<DistributionBarProps> = ({
  distribution,
  distributionPercentage,
  total,
}) => {
  const classes: Array<{ key: ProduceQualityClass; label: string; color: string; border: string }> = [
    { key: 'ripe', label: 'Ripe', color: '#123524', border: '#727973' },
    { key: 'unripe', label: 'Unripe', color: '#727973', border: '#414843' },
    { key: 'old', label: 'Old', color: '#C48B71', border: '#A63D24' },
    { key: 'dried', label: 'Dried', color: '#D4A373', border: '#A63D24' },
    { key: 'damaged', label: 'Damaged', color: '#A63D24', border: '#7A2A17' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Proportion Bar */}
      <div
        style={{
          height: '14px',
          backgroundColor: '#DBE5DD',
          borderRadius: '3px',
          overflow: 'hidden',
          display: 'flex',
          border: '1px solid var(--color-line)',
        }}
      >
        {classes.map((cls) => {
          const pct = distributionPercentage[cls.key] || 0;
          if (pct === 0) return null;
          return (
            <div
              key={cls.key}
              title={`${cls.label}: ${distribution[cls.key]} samples (${pct}%)`}
              style={{
                width: `${pct}%`,
                backgroundColor: cls.color,
                height: '100%',
                transition: 'width 200ms ease',
              }}
            />
          );
        })}
      </div>

      {/* Numerical Table / Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '10px',
        }}
      >
        {classes.map((cls) => {
          const count = distribution[cls.key] || 0;
          const pct = distributionPercentage[cls.key] || 0;
          return (
            <div
              key={cls.key}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--color-line)',
                borderRadius: '4px',
                padding: '10px 12px',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '2px',
                    backgroundColor: cls.color,
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-ink)' }}>
                  {cls.label}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-ink)' }} className="tabular-numbers">
                  {count} <span style={{ fontSize: '11px', fontWeight: 400, color: 'var(--color-muted)' }}>/ {total}</span>
                </span>
                <span style={{ fontSize: '12px', color: 'var(--color-muted)', fontWeight: 500 }} className="tabular-numbers">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
