/**
 * Promo v2 (route /promo?v=2): silent walkthrough of the deployed site.
 * `?v=2&render=1` exposes window.__promo for the frame-exact renderer.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import '../promo.css';
import { ParticleField } from '../primitives';
import { clamp, appear } from '../motion';
import { InternalClock } from '../timeline';
import { Screen } from './Screen';
import { PromoThreeV2 } from './threeV2';
import { SCENES_V2, SCENE_FADE, TOTAL_V2, URL_TEXT, sceneAtV2, type TimedSceneV2 } from './timelineV2';

const RENDER_MODE = new URLSearchParams(window.location.search).get('render') === '1';
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const decodeImages = () =>
  Promise.all(Array.from(document.images).map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))));

const Wordmark: React.FC<{ o: number; top: number; size?: number }> = ({ o, top, size = 92 }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
    <div className="pr-serif" style={{ fontSize: size }}>
      Circu<span style={{ color: 'var(--pr-mint)' }}>Lens</span>
    </div>
  </div>
);

const CaptionBar: React.FC<{ s: TimedSceneV2; lt: number }> = ({ s, lt }) => (
  <>
    {(s.captions ?? []).map((c, i) => {
      const o = Math.min(clamp((lt - c.a) / 0.4), clamp((c.b - lt) / 0.4));
      if (o <= 0) return null;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 1016,
            display: 'flex',
            justifyContent: 'center',
            opacity: o,
            transform: `translateY(${(1 - o) * 8}px)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 600, color: '#F2FCF4', letterSpacing: '0.005em' }}>
            {c.text}
            {c.tag && (
              <span style={{ fontSize: 18, fontWeight: 600, padding: '4px 12px', borderRadius: 999, border: '1px solid rgba(153,211,175,.6)', color: '#99D3AF' }}>
                {c.tag}
              </span>
            )}
          </div>
        </div>
      );
    })}
  </>
);

const SceneLayer: React.FC<{ s: TimedSceneV2; t: number }> = ({ s, t }) => {
  const lt = t - s.start;
  const fadeIn = s.n === 1 ? 1 : clamp(lt / SCENE_FADE);
  const fadeOut = s.n === 18 ? 1 : clamp((s.dur - lt) / SCENE_FADE + 1);
  const o = Math.min(fadeIn, fadeOut);
  let body: React.ReactNode = null;
  if (s.kind === 'logo') body = <Wordmark o={appear(lt, 1.0, 2.0)} top={770} />;
  if (s.kind === 'outro')
    body = (
      <>
        <Wordmark o={appear(lt, 0.5, 1.4)} top={760} />
        <div className="pr-caption" style={{ position: 'absolute', left: 0, right: 0, top: 890, textAlign: 'center', fontSize: 30, opacity: appear(lt, 1.2, 2.0) }}>
          {URL_TEXT}
        </div>
      </>
    );
  if (s.kind === 'text')
    body = (
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
        <div className="pr-eyebrow" style={{ fontSize: 20, opacity: appear(lt, 0.2, 0.9) }}>
          CircuLens
        </div>
        <div className="pr-serif" style={{ fontSize: 84, textAlign: 'center', lineHeight: 1.1, opacity: appear(lt, 0.5, 1.4), transform: `translateY(${(1 - appear(lt, 0.5, 1.4)) * 20}px)` }}>
          Cek kondisi cabai dari foto.
        </div>
        <div className="pr-caption" style={{ fontSize: 32, opacity: appear(lt, 1.3, 2.2) }}>
          Deteksi per cabai, risiko penyimpanan, dan langkah berikutnya.
        </div>
      </div>
    );
  if (s.kind === 'screen' || (s.kind === 'laptop' && s.segs)) {
    const panelO = s.kind === 'laptop' ? clamp((lt - (s.handoff ?? 0) + 0.3) / 0.35) : 1;
    body = <Screen segs={s.segs ?? []} t={lt} opacity={panelO} />;
  }
  return (
    <div className="pr-scene" style={{ opacity: o }}>
      {body}
      <CaptionBar s={s} lt={lt} />
    </div>
  );
};

const Stage: React.FC<{ t: number; canvasRef: React.RefObject<HTMLCanvasElement | null> }> = ({ t, canvasRef }) => (
  <>
    <ParticleField t={t} />
    <canvas ref={canvasRef} width={1920} height={1080} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080 }} />
    {SCENES_V2.map((s) => (t >= s.start - 0.001 && t < s.end + SCENE_FADE ? <SceneLayer key={s.n} s={s} t={t} /> : null))}
  </>
);

const PromoV2Page: React.FC = () => {
  const clockRef = useRef(new InternalClock(TOTAL_V2));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const threeRef = useRef<PromoThreeV2 | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    if (!canvasRef.current) return;
    const three = new PromoThreeV2(canvasRef.current);
    threeRef.current = three;
    void three.ready.then(() => three.render(clockRef.current.now()));
    return () => {
      three.dispose();
      threeRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!RENDER_MODE) return;
    document.documentElement.style.overflow = 'hidden';
    window.__promo = {
      duration: TOTAL_V2,
      ready: document.fonts.ready
        .then(() => threeRef.current?.ready)
        .then(decodeImages)
        .then(() => undefined),
      async setTime(time: number) {
        flushSync(() => setT(time));
        await decodeImages();
        threeRef.current?.render(time);
        await nextFrame();
        await nextFrame();
      },
    };
    return () => {
      delete window.__promo;
    };
  }, []);

  useLayoutEffect(() => {
    if (RENDER_MODE) return;
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(el.clientWidth / 1920, el.clientHeight / 1080)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!RENDER_MODE) threeRef.current?.render(t);
  }, [t]);

  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const tick = () => {
      const now = clockRef.current.now();
      setT(now);
      if (now >= TOTAL_V2) {
        clockRef.current.pause();
        setPlaying(false);
        return;
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const play = useCallback(() => {
    if (clockRef.current.now() >= TOTAL_V2) clockRef.current.seek(0);
    clockRef.current.play();
    setPlaying(true);
  }, []);
  const pause = useCallback(() => {
    clockRef.current.pause();
    setPlaying(false);
  }, []);

  if (RENDER_MODE) {
    return (
      <div className="pr-root" style={{ padding: 0 }}>
        <div className="pr-stage" style={{ transform: 'none' }}>
          <Stage t={t} canvasRef={canvasRef} />
        </div>
      </div>
    );
  }

  return (
    <div className="pr-root">
      <div className="pr-viewport" ref={viewportRef}>
        <div className="pr-stage" style={{ transform: `scale(${scale})` }} aria-label="CircuLens promo v2">
          <Stage t={t} canvasRef={canvasRef} />
        </div>
      </div>
      <div className="pr-controls">
        {playing ? (
          <button type="button" className="pr-btn" onClick={pause}>
            <Pause size={15} /> Pause
          </button>
        ) : (
          <button type="button" className="pr-btn" onClick={play}>
            <Play size={15} /> Play
          </button>
        )}
        <button
          type="button"
          className="pr-btn"
          onClick={() => {
            clockRef.current.seek(0);
            setT(0);
          }}
        >
          <RotateCcw size={15} /> Awal
        </button>
        <input
          className="pr-range"
          type="range"
          min={0}
          max={TOTAL_V2}
          step={0.05}
          value={t}
          onChange={(e) => {
            clockRef.current.seek(Number(e.target.value));
            setT(clockRef.current.now());
          }}
          aria-label="Seek"
        />
        <span className="pr-time">
          {fmt(t)} / {fmt(TOTAL_V2)}
        </span>
        <span className="pr-scene-label">{sceneAtV2(t).label}</span>
      </div>
      <p className="pr-note">Promo v2 · tanpa audio · tangkapan asli dari circulens-xi.vercel.app.</p>
    </div>
  );
};

export default PromoV2Page;
