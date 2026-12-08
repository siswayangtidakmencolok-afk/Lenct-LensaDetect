/**
 * BboxCanvas — renders an image with object detection bounding box overlays.
 *
 * Props:
 *   imageFile    — the original File object to render
 *   detections   — array of Detection objects from the backend
 *   width        — optional display width (defaults to 100% of container)
 */

import React, { useEffect, useRef } from 'react';
import type { Detection } from '../../types/api';

// Label → color mapping matching CircuLens design tokens
// Keep in sync with --cond-* tokens in styles/globals.css (canvas cannot read CSS vars)
const LABEL_COLORS: Record<string, string> = {
  ripe:    '#A63D24',
  unripe:  '#366D4F',
  damaged: '#BA1A1A',
  dried:   '#8A6A2F',
  old:     '#5E6660',
};

const DEFAULT_COLOR = '#151D19'; // ink

function getLabelColor(label: string): string {
  return LABEL_COLORS[label.toLowerCase()] ?? DEFAULT_COLOR;
}

interface BboxCanvasProps {
  imageFile: File;
  detections: Detection[];
}

const BboxCanvas: React.FC<BboxCanvasProps> = ({ imageFile, detections }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    const objectUrl = URL.createObjectURL(imageFile);

    img.onload = () => {
      const container = containerRef.current;
      const displayWidth = container ? container.clientWidth : img.naturalWidth;
      const scale = displayWidth / img.naturalWidth;
      const displayHeight = img.naturalHeight * scale;

      canvas.width  = displayWidth;
      canvas.height = displayHeight;

      // Draw image
      ctx.drawImage(img, 0, 0, displayWidth, displayHeight);

      // Draw each detection box
      for (const det of detections) {
        const [bx, by, bw, bh] = det.bbox;
        const x = bx * scale;
        const y = by * scale;
        const w = bw * scale;
        const h = bh * scale;

        const color = getLabelColor(det.label);
        const confPct = Math.round(det.confidence * 100);
        const labelText = `${det.label} ${confPct}%`;

        // Box stroke
        ctx.strokeStyle = color;
        ctx.lineWidth   = 2;
        ctx.strokeRect(x, y, w, h);

        // Label background
        const fontSize = Math.max(10, Math.round(displayWidth / 30));
        ctx.font = `600 ${fontSize}px 'Plus Jakarta Sans', system-ui, sans-serif`;
        const textWidth = ctx.measureText(labelText).width;
        const padX = 5;
        const padY = 3;
        const labelHeight = fontSize + padY * 2;

        // Position label above box, clamp to canvas top
        const labelY = y - labelHeight < 0 ? y : y - labelHeight;

        ctx.fillStyle = color;
        ctx.fillRect(x, labelY, textWidth + padX * 2, labelHeight);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(labelText, x + padX, labelY + fontSize);
      }

      URL.revokeObjectURL(objectUrl);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
    };

    img.src = objectUrl;
  }, [imageFile, detections]);

  return (
    <div ref={containerRef} style={{ width: '100%' }}>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '6px' }}
      />
    </div>
  );
};

export default BboxCanvas;
