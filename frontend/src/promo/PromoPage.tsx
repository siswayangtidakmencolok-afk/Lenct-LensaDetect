import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Pause, Play, RotateCcw, Maximize, Download } from 'lucide-react';
import './promo.css';
import { AudioClock, CROSSFADE, SCENES, TOTAL_DURATION, presenterAt, sceneAt, type SceneId, type TimeSource } from './timeline';
import { clamp, easeInOut, prog } from './motion';
import { ParticleField, type SceneProps } from './primitives';
import { TitleScene, IntroScene, RoleScene, AnnotateScene, ExportScene, PurposeScene } from './scenesIntro';
import { OverviewScene, ManualScene, DetectScene, WhyChiliScene, TechScene, CloseScene } from './scenesDemo';
import { FlyThroughScene, Inset, LogoInScene, LogoOutScene, PresenterLabel, ShowcaseScene } from './scenes3d';
import { PromoThree } from './three';

const SCENE_COMPONENTS: Record<SceneId, React.FC<SceneProps>> = {
  logoIn: LogoInScene,
  flyThrough: FlyThroughScene,
  showcase: ShowcaseScene,
  logoOut: LogoOutScene,
  title: TitleScene,
  intro: IntroScene,
  role: RoleScene,
  annotate: AnnotateScene,
  export: ExportScene,
  purpose: PurposeScene,
  overview: OverviewScene,
  manual: ManualScene,
  detect: DetectScene,
  whyChili: WhyChiliScene,
  tech: TechScene,
  close: CloseScene,
};

/** Scenes whose content sits beside the 3D phone (scaled into the right-hand inset). */
const INSET_SCENES = new Set<SceneId>(['title', 'role', 'annotate', 'export']);

const NARRATION_SRC = '/promo-media/narration-full.mp3';
/** Rendered video offered for download (a copy of promo-assets/output/). */
const VIDEO_DOWNLOAD = '/promo-media/output/CircuLens-Promo-v1.1.mp4';

const RENDER_MODE = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('render') === '1';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

declare global {
  interface Window {
    __promo?: { duration: number; ready: Promise<void>; setTime(t: number): Promise<void> };
  }
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const decodeImages = () =>
  Promise.all(Array.from(document.images).map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))));

/** One frame of the promo at time t (shared by preview and offline render). */
const Stage: React.FC<{ t: number; playing: boolean; canvasRef: React.RefObject<HTMLCanvasElement | null> }> = ({
  t,
  playing,
  canvasRef,
}) => {
  const pres = presenterAt(t);
  const presScenes = pres ? SCENES.filter((s) => s.presenter === pres.id) : [];
  const labelO = pres
    ? easeInOut(prog(t, presScenes[0].start + 0.6, presScenes[0].start + 1.6)) *
      (1 - easeInOut(prog(t, presScenes[presScenes.length - 1].end - 0.8, presScenes[presScenes.length - 1].end)))
    : 0;
  return (
    <>
      <ParticleField t={t} />
      <canvas ref={canvasRef} width={1920} height={1080} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080 }} />
      {SCENES.map((s, idx) => {
        // Mounted from its start until its fade-out ends (end + CROSSFADE).
        if (t < s.start - 0.001 || t > s.end + CROSSFADE) return null;
        const local = t - s.start;
        const fadeIn = idx === 0 ? 1 : clamp(local / CROSSFADE);
        const fadeOut = idx === SCENES.length - 1 ? 1 : clamp(1 - (t - s.end) / CROSSFADE);
        const Comp = SCENE_COMPONENTS[s.id];
        const body = <Comp t={local} d={s.duration} playing={playing} />;
        return (
          <div key={s.id} className="pr-scene" style={{ opacity: Math.min(fadeIn, fadeOut) }}>
            {INSET_SCENES.has(s.id) ? <Inset>{body}</Inset> : body}
          </div>
        );
      })}
      {labelO > 0 && <PresenterLabel o={labelO} />}
    </>
  );
};

/**
 * Promo (route /promo). Time comes from the narration audio (AudioClock), so
 * scene changes follow the voice. `?render=1` switches to a frame-exact mode
 * used by scripts/render-promo.mjs.
 */
const PromoV1: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const clockRef = useRef<TimeSource | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const threeRef = useRef<PromoThree | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [scale, setScale] = useState(0.5);
  const [videoReady, setVideoReady] = useState(false);

  // WebGL layer.
  useEffect(() => {
    if (!canvasRef.current) return;
    const three = new PromoThree(canvasRef.current);
    threeRef.current = three;
    three.render(0);
    return () => {
      three.dispose();
      threeRef.current = null;
    };
  }, []);

  // Clock bound to the narration.
  useEffect(() => {
    if (audioRef.current && !clockRef.current) clockRef.current = new AudioClock(audioRef.current, TOTAL_DURATION);
  }, []);

  // Offline render API: set an exact time, wait for decoded video frames, draw.
  useEffect(() => {
    if (!RENDER_MODE) return;
    document.documentElement.style.overflow = 'hidden';
    window.__promo = {
      duration: TOTAL_DURATION,
      ready: document.fonts.ready.then(decodeImages).then(() => undefined),
      async setTime(time: number) {
        flushSync(() => setT(time));
        await decodeImages();
        await threeRef.current?.syncVideo(time, false, true);
        threeRef.current?.render(time);
        await nextFrame();
        await nextFrame();
      },
    };
    return () => {
      delete window.__promo;
    };
  }, []);

  // Fit the 1920x1080 stage into the viewport (preview only).
  useLayoutEffect(() => {
    if (RENDER_MODE) return;
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(el.clientWidth / 1920, el.clientHeight / 1080)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Preview: redraw WebGL and keep the muted clip near the narration time.
  useEffect(() => {
    if (RENDER_MODE) return;
    void threeRef.current?.syncVideo(t, playing, false);
    threeRef.current?.render(t);
  }, [t, playing]);

  // Preview render loop, driven by the narration clock.
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const tick = () => {
      const clock = clockRef.current;
      if (!clock) return;
      const now = clock.now();
      setT(now);
      if (now >= TOTAL_DURATION) {
        clock.pause();
        setPlaying(false);
        return;
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);

  // Enable "Download Video" only when the rendered file is actually served.
  useEffect(() => {
    if (RENDER_MODE) return;
    fetch(VIDEO_DOWNLOAD, { method: 'HEAD' })
      .then((r) => setVideoReady(r.ok && (r.headers.get('content-type') ?? '').startsWith('video')))
      .catch(() => setVideoReady(false));
  }, []);

  const play = useCallback(() => {
    const c = clockRef.current;
    if (!c) return;
    if (c.now() >= TOTAL_DURATION) c.seek(0);
    c.play();
    setPlaying(true);
  }, []);
  const pause = useCallback(() => {
    clockRef.current?.pause();
    setPlaying(false);
    setT(clockRef.current?.now() ?? 0);
  }, []);
  const replay = useCallback(() => {
    clockRef.current?.seek(0);
    setT(0);
    clockRef.current?.play();
    setPlaying(true);
  }, []);
  const seek = useCallback((s: number) => {
    clockRef.current?.seek(s);
    setT(clockRef.current?.now() ?? s);
  }, []);
  const fullscreen = useCallback(() => {
    void viewportRef.current?.requestFullscreen?.();
  }, []);

  useEffect(() => {
    if (RENDER_MODE) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (clockRef.current?.playing) pause();
        else play();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [play, pause]);

  if (RENDER_MODE) {
    return (
      <div className="pr-root" style={{ padding: 0 }}>
        <div className="pr-stage" style={{ transform: 'none' }}>
          <Stage t={t} playing={false} canvasRef={canvasRef} />
        </div>
      </div>
    );
  }

  const current = sceneAt(t);

  return (
    <div className="pr-root">
      <audio ref={audioRef} src={NARRATION_SRC} preload="auto" />
      <div className="pr-viewport" ref={viewportRef}>
        <div className="pr-stage" style={{ transform: `scale(${scale})` }} aria-label="CircuLens promo animation">
          <Stage t={t} playing={playing} canvasRef={canvasRef} />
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
        <button type="button" className="pr-btn" onClick={replay}>
          <RotateCcw size={15} /> Replay
        </button>
        <input
          className="pr-range"
          type="range"
          min={0}
          max={TOTAL_DURATION}
          step={0.05}
          value={t}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Seek"
        />
        <span className="pr-time">
          {fmt(t)} / {fmt(TOTAL_DURATION)}
        </span>
        <span className="pr-scene-label">{current.label}</span>
        <button type="button" className="pr-btn" onClick={fullscreen} title="Fullscreen stage">
          <Maximize size={15} /> Fullscreen
        </button>
        {videoReady ? (
          <a className="pr-btn" href={VIDEO_DOWNLOAD} download="CircuLens-Promo-v1.1.mp4">
            <Download size={15} /> Download Video
          </a>
        ) : (
          <button type="button" className="pr-btn" disabled title="Video belum dirender">
            <Download size={15} /> Download Video
          </button>
        )}
      </div>
      <p className="pr-note">
        Waktu mengikuti audio narasi (sound-voice + sound-voice(2)); footage presenter dibisukan dan disinkronkan ke narasi.
        Space = play/pause.
      </p>
    </div>
  );
};

/** `/promo?v=2` loads the silent UI walkthrough (promo v2); otherwise the narrated v1. */
const PromoV2Page = lazy(() => import('./v2/PromoV2Page'));
const IS_V2 = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('v') === '2';

const PromoPage: React.FC = () =>
  IS_V2 ? (
    <Suspense fallback={null}>
      <PromoV2Page />
    </Suspense>
  ) : (
    <PromoV1 />
  );

export default PromoPage;
