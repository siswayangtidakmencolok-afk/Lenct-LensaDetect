import React, { useEffect, useRef } from 'react';
import { rand } from './motion';

export interface SceneProps {
  /** Seconds since the scene started (may be slightly negative/over during cross-fades). */
  t: number;
  /** Scene duration in seconds. */
  d: number;
  /** Whether the timeline is currently playing. */
  playing: boolean;
}

export const MEDIA = {
  presenter: '/promo-media/presenter.webm',
  dataset: '/promo-media/dataset-damaged-001.jpg',
  overview: '/promo-media/overview.png',
  batch: '/promo-media/batch-analysis.png',
  detection: '/promo-media/object-detection.png',
} as const;

/** Real annotation of the dataset sample (see promo-assets/dataset-sample/damaged_001.annotation.json). */
export const DATASET_SAMPLE = {
  file: 'damaged_001__new_mexico_green_chile_damaged_IMG_20220916_075904.jpg',
  width: 256,
  height: 256,
  annotationId: 1,
  label: 'damaged',
  bbox: [0.0, 79.5, 238.48, 123.9] as const,
};

export const CLASSES = ['damaged', 'dried', 'old', 'ripe', 'unripe'] as const;

/* -------------------------------------------------------------- */

interface GlassProps {
  x: number;
  y: number;
  w: number;
  h: number;
  /** 3D tilt in degrees (rotateY), as in the reference's floating panels. */
  tilt?: number;
  scale?: number;
  opacity?: number;
  title?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const Glass: React.FC<GlassProps> = ({ x, y, w, h, tilt = 0, scale = 1, opacity = 1, title, style, children }) => (
  <div
    className="pr-glass"
    style={{
      left: x,
      top: y,
      width: w,
      height: h,
      opacity,
      transform: `perspective(2200px) rotateY(${tilt}deg) rotateX(${Math.abs(tilt) * 0.25}deg) scale(${scale})`,
      ...style,
    }}
  >
    {title !== undefined && (
      <div className="pr-glass-bar">
        <span className="pr-dot" />
        <span className="pr-dot" />
        <span className="pr-dot" />
        <span style={{ marginLeft: 8 }}>{title}</span>
      </div>
    )}
    {children}
  </div>
);

export const Chip: React.FC<{
  x: number;
  y: number;
  opacity?: number;
  scale?: number;
  active?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ x, y, opacity = 1, scale = 1, active, children, style }) => (
  <div
    className={`pr-chip${active ? ' pr-chip-active' : ''}`}
    style={{ left: x, top: y, opacity, transform: `scale(${scale})`, transformOrigin: 'left center', ...style }}
  >
    {children}
  </div>
);

/** Browser-style frame around a real screenshot of this repo's UI. */
export const ShotFrame: React.FC<{ src: string; label: string; opacity?: number }> = ({ src, label, opacity = 1 }) => (
  <div style={{ position: 'absolute', inset: 0, opacity }}>
    <img className="pr-shot" src={src} alt={label} draggable={false} />
  </div>
);

/** Small chili glyph used for abstract, data-free illustrations. */
export const ChiliGlyph: React.FC<{ size?: number; color?: string; style?: React.CSSProperties }> = ({
  size = 60,
  color = 'var(--pr-mint)',
  style,
}) => (
  <svg width={size} height={size * 0.5} viewBox="0 0 120 60" style={style} aria-hidden>
    <path d="M14 34 C 34 12, 78 10, 104 24 C 90 40, 46 52, 14 34 Z" fill={color} opacity={0.85} />
    <path d="M104 24 C 110 18, 112 12, 118 10" stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
  </svg>
);

/* -------------------------------------------------------------- */

const N_PARTICLES = 110;

/**
 * Ambient star/pollen field drawn on a canvas. Positions are a pure function of
 * `t`, so pausing and seeking stay deterministic.
 */
export const ParticleField: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, 1920, 1080);
    for (let i = 0; i < N_PARTICLES; i++) {
      const sx = rand(i) * 1920;
      const sy = rand(i + 500) * 1080;
      const speed = 6 + rand(i + 900) * 14;
      const x = (sx + t * speed) % 1960 - 20;
      const y = sy + Math.sin(t * 0.3 + i) * 12;
      const r = 0.8 + rand(i + 1300) * 1.8;
      const a = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * (0.6 + rand(i + 1700)) + i));
      ctx.beginPath();
      ctx.fillStyle = `rgba(153, 211, 175, ${a})`;
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [t]);
  return <canvas ref={ref} width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden />;
};

/**
 * Particle dissolve: a rectangle breaking into mint particles that drift right,
 * echoing the reference video's dissolve transition. `p` is 0..1.
 */
export const Dissolve: React.FC<{ x: number; y: number; w: number; h: number; p: number; count?: number }> = ({
  x,
  y,
  w,
  h,
  p,
  count = 220,
}) => {
  if (p <= 0 || p >= 1) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const px = x + rand(i + 31) * w;
        const py = y + rand(i + 77) * h;
        const delay = (px - x) / w * 0.45;
        const q = Math.max(0, Math.min(1, (p - delay) / 0.55));
        if (q <= 0) return null;
        const dx = q * (260 + rand(i + 3) * 520);
        const dy = q * (rand(i + 9) - 0.6) * 220;
        return (
          <circle
            key={i}
            cx={px + dx}
            cy={py + dy}
            r={1.5 + rand(i + 5) * 2.5}
            fill="#99D3AF"
            opacity={(1 - q) * 0.9}
          />
        );
      })}
    </svg>
  );
};
