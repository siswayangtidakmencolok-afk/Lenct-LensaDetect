/**
 * DOM layers that accompany the three.js moments, plus the long presenter
 * showcase that runs beside demo-2. Only real material is shown: cropped
 * screenshots of this repo's UI and the dataset sample with its real annotation.
 */
import React from 'react';
import { appear, easeInOut, prog } from './motion';
import { Chip, MEDIA, type SceneProps } from './primitives';
import { AnnotateScene } from './scenesIntro';
import { CROP, ScreenPanel } from './scenesDemo';
import { PHONE_X } from './three';

const Wordmark: React.FC<{ o: number; size?: number; top?: number }> = ({ o, size = 96, top = 760 }) => (
  <div
    style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}
  >
    <div className="pr-serif" style={{ fontSize: size, letterSpacing: '-0.01em' }}>
      Circu<span style={{ color: 'var(--pr-mint)' }}>Lens</span>
    </div>
  </div>
);

/** Moment 1 — the 3D lens logo renders on the WebGL layer; this adds the wordmark. */
export const LogoInScene: React.FC<SceneProps> = ({ t }) => <Wordmark o={appear(t, 0.7, 1.6)} />;

/** Moment 4 — closing logo. */
export const LogoOutScene: React.FC<SceneProps> = ({ t }) => <Wordmark o={appear(t, 0, 0.6)} />;

/** Moment 3 — the ring tunnel is pure WebGL; nothing to overlay. */
export const FlyThroughScene: React.FC<SceneProps> = () => null;

/** Name label under the 3D phone while a presenter clip is on screen. */
export const PresenterLabel: React.FC<{ o: number }> = ({ o }) => (
  <div
    style={{
      position: 'absolute',
      left: PHONE_X - 260,
      width: 520,
      top: 968,
      textAlign: 'center',
      opacity: o,
      transform: `translateY(${(1 - o) * 14}px)`,
    }}
  >
    <span className="pr-serif" style={{ fontSize: 40 }}>Fhazwan</span>
    <span className="pr-caption" style={{ fontSize: 22, marginLeft: 14 }}>Tim pengembangan CircuLens AI</span>
  </div>
);

/** Right-hand region used beside the phone: full-stage scenes scaled into it. */
export const INSET = { x: 640, y: 170, s: 0.66 } as const;
export const Inset: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: 1920,
      height: 1080,
      transformOrigin: '0 0',
      transform: `translate(${INSET.x}px, ${INSET.y}px) scale(${INSET.s})`,
    }}
  >
    {children}
  </div>
);

/* ------------------------------------------------------------- showcase */

type Slot =
  | { kind: 'shot'; src: string; title: string; cropH: number; focus: [number, number]; tilt: number }
  | { kind: 'dataset' };

const SHOTS: Slot[] = [
  { kind: 'shot', src: MEDIA.overview, title: 'Overview', cropH: CROP.overview, focus: [560, 360], tilt: -5 },
  { kind: 'shot', src: MEDIA.batch, title: 'Batch Analysis', cropH: CROP.batch, focus: [980, 420], tilt: 5 },
  { kind: 'dataset' },
  { kind: 'shot', src: MEDIA.detection, title: 'Object Detection', cropH: CROP.detection, focus: [800, 380], tilt: -5 },
];

const SLOT_LEN = 14.5;
const FADE = 0.9;

export const ShowcaseScene: React.FC<SceneProps> = ({ t, d }) => {
  const n = Math.max(1, Math.round(d / SLOT_LEN));
  const len = d / n;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = i * len;
    const b = a + len;
    if (t < a - FADE || t > b + FADE) continue;
    const local = t - a;
    const o = Math.min(i === 0 ? 1 : easeInOut(prog(t, a - FADE / 2, a + FADE / 2)), i === n - 1 ? 1 : 1 - easeInOut(prog(t, b - FADE / 2, b + FADE / 2)));
    const slot = SHOTS[i % SHOTS.length];
    const pass = Math.floor(i / SHOTS.length); // vary motion on repeat passes
    if (slot.kind === 'dataset') {
      out.push(
        <div key={i} style={{ position: 'absolute', inset: 0, opacity: o }}>
          <Inset>
            <AnnotateScene t={local + 6} d={len + 6} playing={false} />
          </Inset>
        </div>,
      );
      continue;
    }
    const k = local / len;
    const zoom = 1 + 0.14 * easeInOut(k);
    const focus: [number, number] = pass % 2 === 0 ? slot.focus : [1600 - slot.focus[0], slot.focus[1] + 80];
    const w = 1140;
    const h = slot.cropH * (w / 1600) + 44;
    out.push(
      <div key={i} style={{ position: 'absolute', inset: 0, opacity: o }}>
        <ScreenPanel
          src={slot.src}
          title={slot.title}
          x={700}
          y={(1080 - h) / 2 + 10}
          w={w}
          tilt={slot.tilt * (pass % 2 === 0 ? 1 : -1)}
          zoom={zoom}
          focus={focus}
          cropH={slot.cropH}
        />
        <Chip x={700} y={(1080 - h) / 2 - 58} active opacity={appear(local, 0.3, 1.1)}>
          {slot.title}
        </Chip>
      </div>,
    );
  }
  return <>{out}</>;
};
