import React from 'react';

export type ProvenanceKind = 'model' | 'calculated' | 'rule' | 'user';

interface ProvenanceBadgeProps {
  kind: ProvenanceKind;
  customText?: string;
  className?: string;
}

export const ProvenanceBadge: React.FC<ProvenanceBadgeProps> = ({ kind, customText, className = '' }) => {
  const config = {
    model: {
      text: customText || 'Model output',
      bg: '#E6F0E8',
      color: '#123524',
      border: '#C1C8C1',
      title: 'Output generated from EfficientNet-B0 whole-image classification',
    },
    calculated: {
      text: customText || 'Calculated by backend rules',
      bg: '#ECF6EE',
      color: '#151D19',
      border: '#C1C8C1',
      title: 'Calculated using backend scoring algorithms based on submitted context and image distributions',
    },
    rule: {
      text: customText || 'Rule-based options',
      bg: '#E6F0E8',
      color: '#123524',
      border: '#727973',
      title: 'Determined by deterministic backend business rules based on quality class presence',
    },
    user: {
      text: customText || 'User-provided',
      bg: '#FFFFFF',
      color: '#414843',
      border: '#C1C8C1',
      title: 'Provided by the user in the batch analysis submission form',
    },
  }[kind];

  return (
    <span
      title={config.title}
      className={`inline-flex items-center text-xs font-medium px-2 py-0.5 tracking-tight ${className}`}
      style={{
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
        borderRadius: '3px',
        fontSize: '11px',
        lineHeight: '16px',
        letterSpacing: '0.01em',
      }}
    >
      <span
        style={{
          width: '5px',
          height: '5px',
          borderRadius: '50%',
          backgroundColor: kind === 'model' ? '#123524' : kind === 'calculated' ? '#A63D24' : '#727973',
          marginRight: '5px',
          display: 'inline-block',
        }}
      />
      {config.text}
    </span>
  );
};
