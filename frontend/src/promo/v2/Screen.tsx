/**
 * Flat "screen" that replays a real capture of the deployed site with a virtual
 * camera, an animated cursor and highlights. The capture itself is shown as-is;
 * everything else is an overlay. All coordinates are CSS px of the captured page
 * (images are stored at 2x).
 */
import React from 'react';
import { clamp, easeInOut } from '../motion';

export interface Shot {
  src: string;
  w: number;
  h: number;
}
/** Camera keyframe: centre of view and visible width, in image CSS px. */
export interface Cam {
  t: number;
  cx: number;
  cy: number;
  w: number;
}
export interface Cur {
  t: number;
  x: number;
  y: number;
}
export interface Hl {
  a: number;
  b: number;
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Seg {
  shot: Shot;
  a: number;
  b: number;
  cams: Cam[];
  cursor?: Cur[];
  clicks?: number[];
  hl?: Hl[];
  /** Fade length at this segment's edges (default SEG_FADE). Small values give a quick cut. */
  fade?: number;
}

/** Screen panel on the 1920x1080 stage. 16:10, like the captured 1440x900 viewport. */
export const PANEL = { x: 200, y: 52, w: 1520, h: 950 } as const;
export const SITE_BG = '#F7F9F2';
const SEG_FADE = 0.5;

function keyframe<T extends { t: number }>(ks: T[], t: number, fields: (keyof T)[]): Record<string, number> {
  const out: Record<string, number> = {};
  let i = 0;
  while (i < ks.length - 1 && t > ks[i + 1].t) i++;
  const k0 = ks[i];
  const k1 = ks[Math.min(i + 1, ks.length - 1)];
  const p = k1.t === k0.t ? 1 : easeInOut(clamp((t - k0.t) / (k1.t - k0.t)));
  for (const f of fields) out[f as string] = (k0[f] as number) + ((k1[f] as number) - (k0[f] as number)) * p;
  return out;
}

function view(shot: Shot, cams: Cam[], t: number) {
  const { cx, cy, w } = keyframe(cams, t, ['cx', 'cy', 'w']);
  const s = PANEL.w / w;
  const vh = PANEL.h / s;
  const fit = (c: number, size: number, img: number) => (img <= size ? (img - size) / 2 : clamp(c - size / 2, 0, img - size));
  return { s, left: fit(cx, w, shot.w), top: fit(cy, vh, shot.h) };
}

const Cursor: React.FC<{ x: number; y: number; press: number }> = ({ x, y, press }) => (
  <svg
    width={34}
    height={40}
    viewBox="0 0 34 40"
    style={{ position: 'absolute', left: x - 4, top: y - 3, transform: `scale(${1 - 0.12 * press})`, transformOrigin: '4px 3px', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.35))' }}
    aria-hidden
  >
    <path d="M4 3 L4 31 L11.5 24 L16.5 35 L21.5 33 L16.5 22.5 L27 22.5 Z" fill="#111" stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" />
  </svg>
);

const SegView: React.FC<{ seg: Seg; t: number }> = ({ seg, t }) => {
  const local = t;
  const F = seg.fade ?? SEG_FADE;
  const o = Math.min(clamp((local - seg.a) / F + 1), clamp((seg.b - local) / F + 1));
  const lt = clamp(local, seg.a, seg.b);
  const { s, left, top } = view(seg.shot, seg.cams, lt);
  const map = (x: number, y: number) => ({ x: (x - left) * s, y: (y - top) * s });

  let cursor: React.ReactNode = null;
  if (seg.cursor?.length && lt >= seg.cursor[0].t - 0.4) {
    const c = keyframe(seg.cursor, lt, ['x', 'y']);
    const m = map(c.x, c.y);
    const press = Math.max(0, ...(seg.clicks ?? []).map((ct) => (lt >= ct && lt < ct + 0.25 ? 1 - (lt - ct) / 0.25 : 0)));
    const appear = clamp((lt - (seg.cursor[0].t - 0.4)) / 0.4);
    cursor = (
      <div style={{ position: 'absolute', inset: 0, opacity: appear }}>
        {(seg.clicks ?? []).map((ct) => {
          const k = (lt - ct) / 0.6;
          if (k < 0 || k > 1) return null;
          const cc = keyframe(seg.cursor!, ct, ['x', 'y']);
          const cm = map(cc.x, cc.y);
          const r = 12 + 34 * k;
          return (
            <div
              key={ct}
              style={{
                position: 'absolute',
                left: cm.x - r,
                top: cm.y - r,
                width: r * 2,
                height: r * 2,
                borderRadius: '50%',
                border: '3px solid rgba(21,128,61,0.9)',
                background: 'rgba(21,128,61,0.15)',
                opacity: 1 - k,
              }}
            />
          );
        })}
        <Cursor x={m.x} y={m.y} press={press} />
      </div>
    );
  }

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <img
        src={seg.shot.src}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: seg.shot.w,
          height: seg.shot.h,
          transformOrigin: '0 0',
          transform: `translate(${-left * s}px, ${-top * s}px) scale(${s})`,
        }}
      />
      {(seg.hl ?? []).map((h, i) => {
        const ho = Math.min(clamp((lt - h.a) / 0.45), clamp((h.b - lt) / 0.45));
        if (ho <= 0) return null;
        const p = map(h.x, h.y);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: p.x - 6,
              top: p.y - 6,
              width: h.w * s + 12,
              height: h.h * s + 12,
              borderRadius: 14,
              border: '3px solid #15803d',
              boxShadow: `0 0 0 9999px rgba(6,20,13,${0.28 * ho}), 0 0 24px rgba(21,128,61,0.55)`,
              opacity: ho,
              transform: `scale(${0.97 + 0.03 * ho})`,
            }}
          />
        );
      })}
      {cursor}
    </div>
  );
};

/** The screen panel with all segments of one scene; `t` is scene-local time. */
export const Screen: React.FC<{ segs: Seg[]; t: number; opacity?: number }> = ({ segs, t, opacity = 1 }) => (
  <div
    style={{
      position: 'absolute',
      left: PANEL.x,
      top: PANEL.y,
      width: PANEL.w,
      height: PANEL.h,
      borderRadius: 18,
      overflow: 'hidden',
      background: SITE_BG,
      boxShadow: '0 30px 80px rgba(0,0,0,0.45), 0 0 0 1px rgba(153,211,175,0.35)',
      opacity,
    }}
  >
    {segs.map((seg, i) => {
      const F = seg.fade ?? SEG_FADE;
      return t >= seg.a - F && t <= seg.b + F ? <SegView key={i} seg={seg} t={t} /> : null;
    })}
  </div>
);
