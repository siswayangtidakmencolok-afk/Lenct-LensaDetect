import React from 'react';
import type { PredictionItem as PredictionItemType, BatchImageFile } from '../../types/api';
import { ProvenanceBadge } from '../shared/ProvenanceBadge';
import { Image as ImageIcon } from 'lucide-react';

interface PredictionItemProps {
  prediction: PredictionItemType;
  uploadedImages: BatchImageFile[];
}

export const PredictionItem: React.FC<PredictionItemProps> = ({ prediction, uploadedImages }) => {
  // Find matching preview in user-provided session images
  const matchingImage = uploadedImages.find((img) => img.name === prediction.filename);

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'ripe':
        return { bg: '#E6F0E8', text: '#123524', border: '#727973' };
      case 'unripe':
        return { bg: '#ECF6EE', text: '#151D19', border: '#C1C8C1' };
      case 'damaged':
        return { bg: '#FFF1EE', text: '#A63D24', border: '#FFB4A4' };
      case 'old':
      case 'dried':
        return { bg: '#FDF7F2', text: '#A63D24', border: '#E5D6CD' };
      default:
        return { bg: '#FFFFFF', text: '#151D19', border: '#C1C8C1' };
    }
  };

  const style = getQualityColor(prediction.quality);

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid var(--color-line)',
        borderRadius: '4px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: 'var(--shadow-subtle)',
      }}
    >
      {/* Image Preview Container */}
      <div
        style={{
          height: '140px',
          backgroundColor: '#ECF6EE',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {matchingImage ? (
          <img
            src={matchingImage.previewUrl}
            alt={prediction.filename}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'var(--color-sage)' }}>
            <ImageIcon size={28} />
            <span style={{ fontSize: '11px', marginTop: '4px' }}>Image preview</span>
          </div>
        )}
        <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
          <ProvenanceBadge kind="model" />
        </div>
      </div>

      {/* Details */}
      <div style={{ padding: '12px 14px', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div>
          <div
            title={prediction.filename}
            style={{
              fontSize: '12.5px',
              fontWeight: 600,
              color: 'var(--color-ink)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {prediction.filename}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
          {/* Classification Label */}
          <span
            style={{
              backgroundColor: style.bg,
              color: style.text,
              border: `1px solid ${style.border}`,
              borderRadius: '3px',
              padding: '2px 8px',
              fontSize: '12px',
              fontWeight: 600,
              textTransform: 'capitalize',
            }}
          >
            {prediction.quality}
          </span>

          {/* Model Confidence */}
          <div style={{ textAlign: 'right' }}>
            <span
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--color-ink)',
              }}
              className="tabular-numbers"
            >
              {prediction.confidence.toFixed(1)}%
            </span>
            <span
              style={{
                display: 'block',
                fontSize: '10px',
                color: 'var(--color-muted)',
              }}
              title="Maximum softmax probability from the classification head"
            >
              softmax confidence
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
