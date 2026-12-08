import React, { useEffect, useRef } from 'react';
import { Camera, Image as ImageIcon, Info, ArrowRight } from 'lucide-react';
import { appear, easeBack, easeInOut, lerp, prog, rand, clamp } from './motion';
import { Chip, Dissolve, Glass, SceneProps, MEDIA, DATASET_SAMPLE, CLASSES } from './primitives';

/* ============================== 0 · Title ============================== */

export const TitleScene: React.FC<SceneProps> = ({ t }) => {
  const gather = easeInOut(prog(t, 0, 1.8));
  const logo = appear(t, 1.2, 2.2);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        {Array.from({ length: 90 }, (_, i) => {
          const a = (i / 90) * Math.PI * 2;
          const tx = 960 + Math.cos(a) * 330;
          const ty = 540 + Math.sin(a) * 120;
          const x = lerp(rand(i) * 1920, tx, gather);
          const y = lerp(rand(i + 99) * 1080, ty, gather);
          return <circle key={i} cx={x} cy={y} r={2.2} fill="#99D3AF" opacity={0.25 + 0.55 * (1 - logo)} />;
        })}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: logo }}>
        <div className="pr-serif" style={{ fontSize: 132, letterSpacing: `${lerp(0.08, -0.01, logo)}em` }}>
          Circu<span style={{ color: 'var(--pr-mint)' }}>Lens</span>
        </div>
        <div className="pr-caption" style={{ fontSize: 30, transform: `translateY(${(1 - logo) * 16}px)` }}>
          Deteksi kondisi cabai berbasis computer vision
        </div>
      </div>
    </>
  );
};

/* ============================== 1 · Intro (presenter) ============================== */

const CARD = { x: 150, y: 190, w: 864, h: 640 }; // 45% of 1920; clip aspect 576x427

export const IntroScene: React.FC<SceneProps> = ({ t, playing }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const enter = appear(t, 0, 1);
  const dissolveP = prog(t, 5.0, 7.0);
  const cardOpacity = enter * (1 - easeInOut(prog(t, 5.0, 6.2)));
  const push = 1 + 0.04 * prog(t, 0, 5);

  // Keep the muted clip in step with the timeline (also when paused/seeking).
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const want = clamp(t - 0.3, 0, 4.4);
    if (Math.abs(v.currentTime - want) > 0.25) v.currentTime = want;
    if (playing && t > 0.3 && t < 4.7) {
      if (v.paused) void v.play().catch(() => undefined);
    } else if (!v.paused) {
      v.pause();
    }
  }, [t, playing]);

  const panel = appear(t, 5.6, 7.0);
  const lower = appear(t, 1.2, 2.2) * (1 - appear(t, 5.0, 5.8));

  return (
    <>
      <Glass {...CARD} tilt={10} scale={push} opacity={cardOpacity} style={{ filter: `blur(${dissolveP * 6}px)` }}>
        <video
          ref={videoRef}
          src={MEDIA.presenter}
          muted
          playsInline
          preload="auto"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </Glass>
      <Dissolve {...CARD} p={dissolveP} />

      <div style={{ position: 'absolute', left: 1110, top: 360, opacity: lower, transform: `translateX(${(1 - lower) * 30}px)` }}>
        <div className="pr-eyebrow">Tim pengembangan CircuLens AI</div>
        <div className="pr-serif" style={{ fontSize: 96, lineHeight: 1.05, marginTop: 16 }}>Fhazwan</div>
        <div className="pr-caption" style={{ fontSize: 32, marginTop: 14 }}>Dataset &amp; Anotasi</div>
      </div>

      {/* Empty panel arriving where the particles flow, handing over to scene 2 */}
      <Glass x={1000} y={250} w={760} h={520} tilt={-12} opacity={panel * 0.9} scale={0.96 + panel * 0.04} />
    </>
  );
};

/* ============================== 2 · Role ============================== */

const ROLE_STEPS = ['Dataset', 'Anotasi', 'Model AI'];

export const RoleScene: React.FC<SceneProps> = ({ t }) => {
  const p = appear(t, 0, 0.8);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 300, width: 700, opacity: p }}>
        <div className="pr-eyebrow">Peran saya</div>
        <div className="pr-serif" style={{ fontSize: 64, lineHeight: 1.15, marginTop: 18 }}>
          Persiapan dataset dan anotasi data
        </div>
        <div className="pr-caption" style={{ marginTop: 20 }}>untuk pengembangan model artificial intelligence</div>
      </div>
      <Glass x={1000} y={250} w={760} h={520} tilt={-12} opacity={0.9 + 0.1 * p}>
        <svg width={760} height={520} style={{ position: 'absolute', inset: 0 }} aria-hidden>
          {[0, 1].map((i) => {
            const lp = prog(t, 1.6 + i * 1.6, 2.6 + i * 1.6);
            const y1 = 130 + i * 140;
            return (
              <line key={i} x1={150} y1={y1 + 46} x2={150} y2={y1 + 46 + 94 * lp} stroke="#99D3AF" strokeWidth={3} opacity={0.7} />
            );
          })}
        </svg>
        {ROLE_STEPS.map((s, i) => {
          const on = appear(t, 1 + i * 1.6, 1.6 + i * 1.6);
          return (
            <Chip key={s} x={90} y={90 + i * 140} opacity={0.35 + 0.65 * on} scale={0.92 + 0.08 * easeBack(on)} active={on > 0.5}>
              <span className="pr-mono" style={{ color: 'var(--pr-mint)', fontSize: 20 }}>0{i + 1}</span>
              {s}
            </Chip>
          );
        })}
      </Glass>
    </>
  );
};

/* ============================== 3 · Annotation (real dataset sample) ============================== */

const IMG = 600; // displayed size of the 256x256 dataset image

export const AnnotateScene: React.FC<SceneProps> = ({ t, d }) => {
  const enter = appear(t, 0, 1.2);
  const imgIn = appear(t, 0.8, 2.4);
  const draw = easeInOut(prog(t, 3.4, 6.4));
  const tag = easeBack(prog(t, 6.4, 7.2));
  const legend = appear(t, 8, 9);
  const push = 1 + 0.05 * prog(t, 11, d);
  const [bx, by, bw, bh] = DATASET_SAMPLE.bbox;
  const s = IMG / DATASET_SAMPLE.width;
  const step = t < 3.4 ? 0 : t < 6.4 ? 1 : 2;
  const steps = ['Menambahkan gambar ke platform anotasi', 'Bounding box pada setiap objek', 'Label berdasarkan kondisi visual'];

  return (
    <>
      <Glass x={140} y={110} w={1060} h={860} tilt={8} opacity={enter} scale={push} title="Anotasi dataset">
        <div style={{ position: 'absolute', left: 60, top: 84, width: IMG, height: IMG, opacity: imgIn, transform: `translateY(${(1 - imgIn) * 40}px)` }}>
          <img src={MEDIA.dataset} alt="Dataset sample: damaged chili" width={IMG} height={IMG} style={{ display: 'block', borderRadius: 6 }} draggable={false} />
          {/* Overlay uses the image's own pixel space, so the box is the exact COCO bbox. */}
          <svg viewBox={`0 0 ${DATASET_SAMPLE.width} ${DATASET_SAMPLE.height}`} width={IMG} height={IMG} style={{ position: 'absolute', inset: 0 }} aria-hidden>
            <rect
              x={bx}
              y={by}
              width={bw}
              height={bh}
              fill="rgba(153,211,175,0.12)"
              stroke="#B8F0CC"
              strokeWidth={4}
              vectorEffect="non-scaling-stroke"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - draw}
              opacity={draw > 0 ? 1 : 0}
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              left: bx * s,
              top: by * s - 38,
              transform: `scale(${tag})`,
              transformOrigin: 'left bottom',
              background: '#99D3AF',
              color: '#06140D',
              fontWeight: 800,
              fontSize: 22,
              padding: '5px 12px',
              borderRadius: 4,
            }}
          >
            {DATASET_SAMPLE.label}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 700, top: 110, width: 320, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {steps.map((label, i) => (
            <div key={label} style={{ opacity: i <= step ? 1 : 0.3, transition: 'opacity 400ms' }}>
              <div className="pr-mono" style={{ color: 'var(--pr-mint)', fontSize: 18 }}>0{i + 1}</div>
              <div style={{ fontSize: 26, fontWeight: 600, marginTop: 6, lineHeight: 1.3 }}>{label}</div>
            </div>
          ))}
        </div>
        <div className="pr-mono" style={{ position: 'absolute', left: 60, bottom: 40, fontSize: 15, color: 'var(--pr-muted)', opacity: imgIn }}>
          {DATASET_SAMPLE.file} · {DATASET_SAMPLE.width}×{DATASET_SAMPLE.height} · ann #{DATASET_SAMPLE.annotationId} · bbox [{DATASET_SAMPLE.bbox.join(', ')}]
        </div>
      </Glass>

      <Glass x={1300} y={230} w={480} h={560} tilt={-10} opacity={legend}>
        <div style={{ padding: 36 }}>
          <div className="pr-eyebrow" style={{ fontSize: 17 }}>5 kelas kondisi</div>
          <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {CLASSES.map((c, i) => {
              const on = c === DATASET_SAMPLE.label;
              const p = appear(t, 8.3 + i * 0.25, 9 + i * 0.25);
              return (
                <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, fontWeight: on ? 800 : 500, opacity: p * (on ? 1 : 0.65) }}>
                  <span style={{ width: 16, height: 16, borderRadius: 4, background: `var(--pr-cond-${c})` }} />
                  {c}
                  {on && <span style={{ fontSize: 16, color: 'var(--pr-mint)', marginLeft: 'auto' }}>label gambar ini</span>}
                </div>
              );
            })}
          </div>
        </div>
      </Glass>
    </>
  );
};

/* ============================== 4 · Export → training (+ orphan line) ============================== */

const FLOW = ['Diperiksa', 'Diekspor (COCO JSON)', 'Training & evaluasi model'];

export const ExportScene: React.FC<SceneProps> = ({ t }) => {
  const enter = appear(t, 0, 0.9);
  const swap = easeInOut(prog(t, 6.8, 7.6)); // 4b: same panel, content changes
  return (
    <>
      {/* Stack of annotated cards: the real sample on top, two plain cards behind */}
      {[2, 1, 0].map((k) => {
        const fly = easeInOut(prog(t, 1 + k * 0.3, 3.6 + k * 0.3));
        return (
          <div
            key={k}
            className="pr-glass"
            style={{
              left: lerp(170 + k * 26, 760, fly),
              top: lerp(330 - k * 26, 420, fly),
              width: 300,
              height: 300,
              opacity: enter * (1 - fly * 0.85),
              transform: `perspective(1600px) rotateY(12deg) scale(${1 - fly * 0.4})`,
            }}
          >
            {k === 0 ? (
              <div style={{ position: 'relative', width: 300, height: 300 }}>
                <img src={MEDIA.dataset} alt="" width={300} height={300} style={{ display: 'block', opacity: 0.9 }} draggable={false} />
                <svg viewBox="0 0 256 256" width={300} height={300} style={{ position: 'absolute', inset: 0 }} aria-hidden>
                  <rect x={0} y={79.5} width={238.48} height={123.9} fill="none" stroke="#99D3AF" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
            ) : (
              <div style={{ position: 'absolute', inset: 28, border: '2px dashed rgba(153,211,175,0.35)', borderRadius: 6 }} />
            )}
          </div>
        );
      })}

      <Glass x={980} y={220} w={800} h={640} tilt={-12} opacity={enter}>
        {/* 4a: pipeline */}
        <div style={{ position: 'absolute', inset: 0, padding: 56, opacity: 1 - swap }}>
          <div className="pr-eyebrow">Setelah anotasi</div>
          <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 34 }}>
            {FLOW.map((f, i) => {
              const on = appear(t, 2.2 + i * 1.3, 2.9 + i * 1.3);
              return (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: 0.3 + 0.7 * on }}>
                  <span
                    style={{
                      width: 48, height: 48, borderRadius: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      border: '1px solid var(--pr-mint-line)', background: on > 0.5 ? 'rgba(153,211,175,0.18)' : 'transparent',
                      fontSize: 20, color: 'var(--pr-mint)',
                    }}
                    className="pr-mono"
                  >
                    {i + 1}
                  </span>
                  <span style={{ fontSize: 34, fontWeight: 600 }}>{f}</span>
                </div>
              );
            })}
          </div>
        </div>
        {/* 4b: goal of training — shown without any accuracy claim */}
        <div style={{ position: 'absolute', inset: 0, padding: 56, opacity: swap }}>
          <div className="pr-eyebrow">Tujuan model</div>
          <div className="pr-serif" style={{ fontSize: 50, marginTop: 24 }}>Mengenali kondisi cabai</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 44 }}>
            {CLASSES.map((c, i) => {
              const on = appear(t, 7.6 + i * 0.3, 8.1 + i * 0.3);
              return (
                <span
                  key={c}
                  className="pr-chip"
                  style={{ position: 'relative', opacity: 0.3 + 0.7 * on, transform: `scale(${0.9 + 0.1 * easeBack(on)})` }}
                >
                  <span style={{ width: 14, height: 14, borderRadius: 3, background: `var(--pr-cond-${c})` }} />
                  {c}
                </span>
              );
            })}
          </div>
        </div>
      </Glass>
    </>
  );
};

/* ============================== 5 · Purpose ============================== */

export const PurposeScene: React.FC<SceneProps> = ({ t, d }) => {
  const a = appear(t, 0.2, 1.2);
  const icons = [
    { Icon: Camera, label: 'Foto cabai' },
    { Icon: ImageIcon, label: 'Analisis gambar' },
    { Icon: Info, label: 'Informasi awal kondisi' },
  ];
  const push = 1 + 0.03 * prog(t, 0, d);
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${push})` }}>
      <div className="pr-eyebrow" style={{ opacity: a }}>Melalui CircuLens</div>
      <div className="pr-serif" style={{ fontSize: 86, lineHeight: 1.12, textAlign: 'center', maxWidth: 1400, marginTop: 26, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
        Informasi awal kondisi cabai, <span style={{ color: 'var(--pr-mint)' }}>melalui gambar.</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginTop: 80 }}>
        {icons.map(({ Icon, label }, i) => {
          const p = appear(t, 2.5 + i * 1.4, 3.3 + i * 1.4);
          return (
            <React.Fragment key={label}>
              {i > 0 && <ArrowRight size={36} color="#99D3AF" style={{ opacity: p }} />}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
                <div className="pr-glass" style={{ position: 'relative', width: 120, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={52} color="#99D3AF" />
                </div>
                <span style={{ fontSize: 24, color: 'var(--pr-muted)' }}>{label}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
