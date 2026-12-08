import React from 'react';
import { Search } from 'lucide-react';
import { appear, easeBack, easeInOut, lerp, prog, rand } from './motion';
import { Chip, ChiliGlyph, Glass, SceneProps, MEDIA, DATASET_SAMPLE } from './primitives';

/* Screenshots are 1600x1000 captures of this repo's UI (promo-assets/screenshots/repo). */
const SHOT_W = 1600;
const SHOT_H = 1000;

/** A screenshot inside a glass browser frame, with a camera that can push in to a region. */
export const ScreenPanel: React.FC<{
  src: string;
  title: string;
  x: number;
  y: number;
  w: number;
  tilt?: number;
  opacity?: number;
  /** Zoom 1 = full page. Focus is a point in screenshot pixels. */
  zoom?: number;
  focus?: [number, number];
  /** Visible height in screenshot pixels, counted from the top. Used to keep the
   *  System Status panel and offline banners out of frame. */
  cropH?: number;
}> = ({ src, title, x, y, w, tilt = -6, opacity = 1, zoom = 1, focus = [SHOT_W / 2, SHOT_H / 2], cropH = SHOT_H }) => {
  const k = w / SHOT_W;
  const h = cropH * k; // visible window height
  const imgH = SHOT_H * k;
  const fx = focus[0] * k;
  const fy = focus[1] * k;
  // Move the focus point toward the window centre as zoom grows, never exposing an edge
  // and never revealing anything below cropH.
  const tx = Math.max(Math.min((w / 2 - fx) * (zoom - 1), 0), w - w * zoom);
  const ty = Math.max(Math.min((h / 2 - fy) * (zoom - 1), 0), h - cropH * k * zoom);
  return (
    <Glass x={x} y={y} w={w} h={h + 44} tilt={tilt} opacity={opacity} title={title}>
      <div style={{ position: 'relative', width: w, height: h, overflow: 'hidden' }}>
        <img
          src={src}
          alt={title}
          draggable={false}
          style={{ width: w, height: imgH, display: 'block', transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${zoom})` }}
        />
      </div>
    </Glass>
  );
};

/** Visible heights that exclude the red System Status panel / offline banner. */
export const CROP = { overview: 815, batch: 800, detection: 840 } as const;

/* ============================== 6 · Overview (real repo UI) ============================== */

export const OverviewScene: React.FC<SceneProps> = ({ t }) => {
  const enter = appear(t, 0, 1.2);
  const swap = easeInOut(prog(t, 10, 11));
  // 0–6s: slow push-in on the whole page; 6–10s: push to the Condition→Risk→Priority→Action cards.
  const zoomA = lerp(1, 1.05, prog(t, 0, 6)) + easeInOut(prog(t, 6, 9)) * 0.45;
  const zoomB = lerp(1, 1.08, prog(t, 11, 16));
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 70, opacity: enter }}>
        <div className="pr-eyebrow">Demo · website CircuLens</div>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - swap }}>
        <ScreenPanel src={MEDIA.overview} title="localhost · Overview" x={100} y={150} w={1180} opacity={enter} zoom={zoomA} focus={[930, 670]} cropH={CROP.overview} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: swap }}>
        <ScreenPanel src={MEDIA.batch} title="localhost · Batch Analysis" x={100} y={150} w={1180} zoom={zoomB} focus={[720, 420]} cropH={CROP.batch} />
      </div>
      <Chip x={1400} y={300} opacity={appear(t, 1.5, 2.3) * (1 - swap)} active>
        Overview
      </Chip>
      <div className="pr-caption" style={{ position: 'absolute', left: 1400, top: 380, width: 440, fontSize: 24, opacity: appear(t, 2, 2.8) * (1 - swap) }}>
        Halaman pertama saat CircuLens dibuka — titik awal menuju fitur utama.
      </div>
      <Chip x={1400} y={300} opacity={swap} active>
        Batch Analysis
      </Chip>
      <div className="pr-caption" style={{ position: 'absolute', left: 1400, top: 380, width: 440, fontSize: 24, opacity: appear(t, 11.3, 12.1) }}>
        Unggah gambar cabai, periksa kondisi, lalu tinjau sebelum dianalisis.
      </div>
    </>
  );
};

/* ============================== 7 · Manual inspection burden ============================== */

const COLS = 14;
const ROWS = 7;

export const ManualScene: React.FC<SceneProps> = ({ t, d }) => {
  const count = COLS * ROWS;
  const zoomOut = 1.12 - 0.12 * easeInOut(prog(t, 10, d));
  const lensX = lerp(360, 1560, 0.5 + 0.5 * Math.sin(t * 0.45));
  const lensY = lerp(330, 820, 0.5 + 0.5 * Math.sin(t * 0.31 + 1));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoomOut})`, transformOrigin: '50% 60%' }}>
        {Array.from({ length: count }, (_, i) => {
          const order = rand(i + 41);
          const showAt = 1 + order * 10; // pile grows over ~10s
          const p = appear(t, showAt, showAt + 0.6);
          const c = i % COLS;
          const r = Math.floor(i / COLS);
          const x = 250 + c * 102 + (rand(i + 7) - 0.5) * 40;
          const y = 300 + r * 82 + (rand(i + 13) - 0.5) * 30;
          return (
            <div
              key={i}
              style={{ position: 'absolute', left: x, top: y, opacity: p * 0.9, transform: `rotate(${(rand(i + 3) - 0.5) * 70}deg) scale(${0.6 + 0.4 * p})` }}
            >
              <ChiliGlyph size={78} color={rand(i + 19) > 0.5 ? '#C25B45' : '#6FAE82'} />
            </div>
          );
        })}
      </div>
      {/* Manual inspection lens */}
      <div
        style={{
          position: 'absolute', left: lensX - 90, top: lensY - 90, width: 180, height: 180, borderRadius: '50%',
          border: '3px solid #99D3AF', boxShadow: '0 0 30px rgba(153,211,175,0.35)', opacity: appear(t, 3, 4),
          display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end',
        }}
      >
        <Search size={40} color="#99D3AF" style={{ transform: 'translate(20px, 20px)' }} />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 80, width: 1400 }}>
        <div className="pr-eyebrow" style={{ opacity: appear(t, 0, 0.8) }}>Untuk petani</div>
        <div className="pr-serif" style={{ fontSize: 58, marginTop: 14, opacity: appear(t, 0.4, 1.4) }}>
          Pemeriksaan sebelum penyortiran dan distribusi
        </div>
        <div className="pr-caption" style={{ marginTop: 14, opacity: appear(t, 12, 13) }}>
          Pemeriksaan manual makin menantang saat jumlah cabai banyak.
        </div>
      </div>
      <Chip x={120} y={960} opacity={appear(t, 3, 4)}>Pemeriksaan manual</Chip>
    </>
  );
};

/* ============================== 8 · Object location + category ============================== */

export const DetectScene: React.FC<SceneProps> = ({ t, d }) => {
  const enter = appear(t, 0, 1);
  const swap = easeInOut(prog(t, 7, 8));
  const [bx, by, bw, bh] = DATASET_SAMPLE.bbox;
  const S = 560;
  const s = S / 256;
  const loc = appear(t, 1.8, 2.6);
  const cat = appear(t, 3.4, 4.2);
  const zoom = lerp(1, 1.5, easeInOut(prog(t, 8.5, d - 1)));
  return (
    <>
      {/* 8a — concept with the real annotated sample (not a model output) */}
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - swap }}>
        <Glass x={180} y={180} w={S + 80} h={S + 140} tilt={10} opacity={enter}>
          <div style={{ position: 'absolute', left: 40, top: 40, width: S, height: S }}>
            <img src={MEDIA.dataset} alt="" width={S} height={S} style={{ display: 'block', borderRadius: 6 }} draggable={false} />
            <svg viewBox="0 0 256 256" width={S} height={S} style={{ position: 'absolute', inset: 0 }} aria-hidden>
              <rect x={bx} y={by} width={bw} height={bh} fill="none" stroke="#99D3AF" strokeWidth={3} vectorEffect="non-scaling-stroke" />
            </svg>
            <div style={{ position: 'absolute', left: bx * s, top: by * s - 38, background: '#99D3AF', color: '#06140D', fontWeight: 800, fontSize: 22, padding: '5px 12px', borderRadius: 4 }}>
              {DATASET_SAMPLE.label}
            </div>
          </div>
          <div style={{ position: 'absolute', left: 40, bottom: 34, fontSize: 18, color: 'var(--pr-muted)' }}>
            Anotasi dataset
          </div>
        </Glass>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
          <line x1={820} y1={520} x2={1040} y2={420} stroke="#99D3AF" strokeWidth={2} opacity={loc} />
          <line x1={430} y1={350} x2={1040} y2={640} stroke="#99D3AF" strokeWidth={2} opacity={cat} />
        </svg>
        <Chip x={1040} y={390} opacity={loc} scale={0.9 + 0.1 * easeBack(loc)} active>Lokasi objek · bounding box</Chip>
        <Chip x={1040} y={610} opacity={cat} scale={0.9 + 0.1 * easeBack(cat)} active>Kategori kondisi</Chip>
        <div className="pr-caption" style={{ position: 'absolute', left: 1040, top: 730, width: 760, opacity: appear(t, 4.6, 5.4) }}>
          Informasi awal untuk membantu pemeriksaan dan penyortiran.
        </div>
      </div>

      {/* 8b — the real Object Detection page of this repo (empty state, no fake results) */}
      <div style={{ position: 'absolute', inset: 0, opacity: swap }}>
        <ScreenPanel src={MEDIA.detection} title="localhost · Object Detection" x={100} y={150} w={1180} zoom={zoom} focus={[650, 130]} cropH={CROP.detection} />
        <Chip x={1400} y={300} active>Object Detection</Chip>
        <div className="pr-caption" style={{ position: 'absolute', left: 1400, top: 380, width: 440, fontSize: 24 }}>
          Kotak dan confidence ditampilkan sesuai respons detection service.
        </div>
      </div>
    </>
  );
};

/* ============================== 9 · Why chili ============================== */

export const WhyChiliScene: React.FC<SceneProps> = ({ t }) => {
  const words = ['Spesifik', 'Relevan secara lokal'];
  const ring = easeInOut(prog(t, 6.5, 12));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        {[0, 1, 2].map((i) => {
          const r = lerp(120, 300 + i * 150, ring);
          return <circle key={i} cx={1360} cy={560} r={r} fill="none" stroke="#99D3AF" strokeWidth={1.5} opacity={ring * (0.5 - i * 0.12)} />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: 1360 - 110, top: 560 - 55, opacity: appear(t, 0.5, 1.5), transform: `scale(${0.8 + 0.2 * appear(t, 0.5, 1.5)})` }}>
        <ChiliGlyph size={220} color="#E0644B" />
      </div>
      <div style={{ position: 'absolute', left: 150, top: 280, width: 820 }}>
        <div className="pr-eyebrow" style={{ opacity: appear(t, 0, 0.8) }}>Kenapa cabai?</div>
        <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {words.map((w, i) => {
            const p = appear(t, 1.2 + i * 1.6, 2 + i * 1.6);
            return (
              <div key={w} className="pr-serif" style={{ fontSize: 76, opacity: p, transform: `translateX(${(1 - p) * -30}px)` }}>
                {w}
              </div>
            );
          })}
        </div>
        <div className="pr-caption" style={{ marginTop: 40, fontSize: 30, opacity: appear(t, 7, 8) }}>
          Langkah awal — lalu mengeksplorasi teknologi AI untuk kebutuhan yang lebih luas.
        </div>
      </div>
    </>
  );
};

/* ============================== 10 · Technology: two separate lanes ============================== */

interface Node { label: string; sub: string; x: number; }

const LANE_MODEL: Node[] = [
  { label: 'Dataset CVAT', sub: 'Gambar cabai · 5 kelas', x: 300 },
  { label: 'Training & evaluasi', sub: 'YOLOv8', x: 820 },
];
const LANE_APP: Node[] = [
  { label: 'Frontend', sub: 'React · TypeScript · Vite', x: 300 },
  { label: 'Backend API', sub: 'Python · FastAPI · /api/detect', x: 860 },
  { label: 'AI detection service', sub: 'Analisis gambar', x: 1420 },
];

const NodeBox: React.FC<{ n: Node; y: number; on: number }> = ({ n, y, on }) => (
  <div
    className="pr-glass"
    style={{
      left: n.x, top: y, width: 400, height: 150, padding: '26px 30px',
      opacity: 0.35 + 0.65 * on,
      borderColor: on > 0.5 ? '#99D3AF' : undefined,
      boxShadow: on > 0.5 ? '0 0 40px rgba(153,211,175,0.3)' : undefined,
    }}
  >
    <div style={{ fontSize: 32, fontWeight: 700 }}>{n.label}</div>
    <div style={{ fontSize: 22, color: 'var(--pr-muted)', marginTop: 10 }}>{n.sub}</div>
  </div>
);

export const TechScene: React.FC<SceneProps> = ({ t }) => {
  const appOn = appear(t, 0.5, 1.5);
  const modelOn = appear(t, 7, 8);
  const packet = easeInOut(prog(t, 11.5, 16.5));
  const yModel = 250;
  const yApp = 660;
  const px = lerp(LANE_APP[0].x + 400, LANE_APP[2].x, packet);
  return (
    <>
      <div className="pr-eyebrow" style={{ position: 'absolute', left: 150, top: 90, opacity: appear(t, 0, 0.8) }}>Teknologi</div>

      {/* Lane A — model development */}
      <div style={{ position: 'absolute', left: 300, top: yModel - 60, fontSize: 22, color: 'var(--pr-mint)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.4 + 0.6 * modelOn }}>
        Jalur 1 · Pengembangan model
      </div>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        <line x1={700} y1={yModel + 75} x2={820} y2={yModel + 75} stroke="#99D3AF" strokeWidth={3} opacity={0.3 + 0.7 * modelOn} />
        <line x1={700} y1={yApp + 75} x2={860} y2={yApp + 75} stroke="#99D3AF" strokeWidth={3} opacity={0.3 + 0.7 * appOn} />
        <line x1={1260} y1={yApp + 75} x2={1420} y2={yApp + 75} stroke="#99D3AF" strokeWidth={3} opacity={0.3 + 0.7 * appOn} />
        <line x1={150} y1={510} x2={1770} y2={510} stroke="rgba(153,211,175,0.35)" strokeWidth={1.5} strokeDasharray="10 12" />
      </svg>
      {LANE_MODEL.map((n) => (
        <NodeBox key={n.label} n={n} y={yModel} on={modelOn} />
      ))}
      <div style={{ position: 'absolute', left: 1300, top: yModel + 30, width: 470, fontSize: 21, color: 'var(--pr-muted)', opacity: modelOn }}>
        Proses training dan evaluasi model, terpisah dari alur inferensi aplikasi saat ini.
      </div>

      {/* Lane B — application flow used by the frontend today */}
      <div style={{ position: 'absolute', left: 300, top: yApp - 60, fontSize: 22, color: 'var(--pr-mint)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.4 + 0.6 * appOn }}>
        Jalur 2 · Alur aplikasi
      </div>
      {LANE_APP.map((n, i) => (
        <NodeBox key={n.label} n={n} y={yApp} on={i < 2 ? appOn : appear(t, 11, 12)} />
      ))}
      {packet > 0 && packet < 1 && (
        <div
          style={{
            position: 'absolute', left: px - 26, top: yApp + 75 - 26, width: 52, height: 52, borderRadius: 10,
            background: '#99D3AF', boxShadow: '0 0 30px rgba(153,211,175,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <ChiliGlyph size={36} color="#06140D" />
        </div>
      )}
      <div className="pr-caption" style={{ position: 'absolute', left: 300, top: yApp + 190, fontSize: 22, opacity: appear(t, 11.5, 12.3) }}>
        Gambar yang diunggah dikirim melalui API ke layanan deteksi AI.
      </div>
    </>
  );
};

/* ============================== 11 · Close ============================== */

const FEATURES = ['Batch Analysis', 'Object Detection', 'Risk Assessment', 'Circular Options'];
const FEATURE_POS: [number, number][] = [[260, 250], [1340, 230], [300, 800], [1300, 820]];

export const CloseScene: React.FC<SceneProps> = ({ t }) => {
  const logo = appear(t, 0.2, 1.2);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
        <div className="pr-serif" style={{ fontSize: 120, opacity: logo, transform: `scale(${0.94 + 0.06 * logo})` }}>
          Circu<span style={{ color: 'var(--pr-mint)' }}>Lens</span>
        </div>
        <div className="pr-caption" style={{ fontSize: 34, opacity: appear(t, 1, 2) }}>Terima kasih</div>
      </div>
      {FEATURES.map((f, i) => {
        const p = appear(t, 0.8 + i * 0.35, 1.6 + i * 0.35);
        const [x, y] = FEATURE_POS[i];
        const bob = Math.sin(t * 1.1 + i * 1.7) * 10;
        return (
          <Chip key={f} x={x} y={y + bob + (1 - p) * 30} opacity={p} active={i % 2 === 0}>
            {f}
          </Chip>
        );
      })}
    </>
  );
};

