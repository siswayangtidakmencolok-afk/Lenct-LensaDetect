/**
 * Promo v2 — silent UI walkthrough of the deployed site (180 s, no audio).
 *
 * Every screen image is a real capture of https://circulens-xi.vercel.app taken
 * with Playwright (deviceScaleFactor 2) after a real batch analysis. Images were
 * cropped so that cards which must not be readable (estimated kg at risk, the
 * dashboard average score) are not in any source image at all.
 * Coordinates are CSS px of each crop.
 */
import type { Seg, Shot } from './Screen';

const S = (name: string, w: number, h: number): Shot => ({ src: `/promo-media/v2/${name}.png`, w, h });

export const SHOTS = {
  homeHero: S('home-hero', 1440, 900),
  homeLower: S('home-lower', 1440, 2194),
  dashHero: S('dash-hero', 720, 272),
  dashWeather: S('dash-weather', 1280, 495),
  dashCards: S('dash-cards', 636, 255),
  dashCharts: S('dash-charts', 1280, 375),
  dashLower: S('dash-lower', 1280, 1190),
  scanEmpty: S('scan-empty', 1440, 900),
  scanPhotos: S('scan-photos', 1440, 900),
  scanForm: S('scan-form', 1440, 2196),
  resHero: S('res-hero', 1152, 280),
  resCards: S('res-cards', 860, 245),
  resDetect: S('res-detect', 1152, 1795),
  resRisk: S('res-risk', 1152, 1030),
  resActions: S('res-actions', 1152, 1300),
  live: S('live', 1440, 900),
  history: S('history', 1440, 1018),
  mobileHome: S('mobile-home', 390, 844),
} as const;

export type Kind = 'logo' | 'text' | 'screen' | 'laptop' | 'phone' | 'outro';

export interface Caption {
  a: number;
  b: number;
  text: string;
  /** Shown as a small tag next to the caption, e.g. "contoh foto sampel". */
  tag?: string;
}

export interface SceneV2 {
  n: number;
  label: string;
  dur: number;
  kind: Kind;
  segs?: Seg[];
  captions?: Caption[];
  /** For laptop scenes: when the flat screen takes over from the 3D laptop. */
  handoff?: number;
}

const F = 0.5; // overlap between segments (cross-dissolve)

const DEFS: SceneV2[] = [
  { n: 1, label: '1 · Logo 3D', dur: 5, kind: 'logo' },
  { n: 2, label: '2 · Pembuka', dur: 5, kind: 'text' },
  {
    n: 3,
    label: '3 · Home (laptop 3D)',
    dur: 12,
    kind: 'laptop',
    handoff: 6.4,
    segs: [
      {
        shot: SHOTS.homeHero,
        a: 6.4,
        b: 12,
        cams: [
          { t: 6.4, cx: 720, cy: 450, w: 1440 },
          { t: 8.2, cx: 720, cy: 450, w: 1440 },
          { t: 10.4, cx: 430, cy: 400, w: 1000 },
          { t: 12, cx: 430, cy: 400, w: 1000 },
        ],
        cursor: [
          { t: 7.0, x: 1100, y: 700 },
          { t: 9.6, x: 214, y: 498 },
          { t: 12, x: 214, y: 498 },
        ],
        hl: [{ a: 7.2, b: 9.4, x: 112, y: 185, w: 620, h: 135 }],
      },
    ],
    captions: [{ a: 6.6, b: 12, text: 'Halaman utama CircuLens' }],
  },
  {
    n: 4,
    label: '4 · Home bagian bawah',
    dur: 9,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.homeLower,
        a: 0,
        b: 9,
        cams: [
          { t: 0, cx: 720, cy: 300, w: 1440 },
          { t: 2.6, cx: 720, cy: 300, w: 1440 },
          { t: 5.0, cx: 720, cy: 1250, w: 1440 },
          { t: 6.4, cx: 720, cy: 1250, w: 1440 },
          { t: 9, cx: 720, cy: 1745, w: 1440 },
        ],
        hl: [
          { a: 0.4, b: 2.6, x: 610, y: 65, w: 665, h: 305 },
          { a: 5.1, b: 6.5, x: 80, y: 1086, w: 1280, h: 326 },
          { a: 7.4, b: 9, x: 80, y: 1444, w: 1280, h: 370 },
        ],
      },
    ],
    captions: [
      { a: 0, b: 3, text: 'Coba langsung dengan foto bawaan', tag: 'contoh foto sampel' },
      { a: 3, b: 9, text: 'Deteksi, risiko, dan langkah berikutnya' },
    ],
  },
  {
    n: 5,
    label: '5 · Dashboard & cuaca',
    dur: 14,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.dashHero,
        a: 0,
        b: 4.5,
        cams: [
          { t: 0, cx: 360, cy: 136, w: 820 },
          { t: 4.5, cx: 360, cy: 136, w: 760 },
        ],
        cursor: [
          { t: 1.4, x: 560, y: 60 },
          { t: 3.6, x: 120, y: 200 },
        ],
      },
      {
        shot: SHOTS.dashWeather,
        a: 4.5 - F,
        b: 14,
        cams: [
          { t: 4, cx: 640, cy: 248, w: 1280 },
          { t: 7.5, cx: 640, cy: 248, w: 1280 },
          { t: 10.5, cx: 640, cy: 248, w: 1220 },
          { t: 14, cx: 640, cy: 248, w: 1220 },
        ],
        hl: [
          { a: 5.2, b: 7.6, x: 1000, y: 20, w: 270, h: 40 },
          { a: 8.2, b: 13.6, x: 270, y: 100, w: 990, h: 165 },
        ],
      },
    ],
    captions: [
      { a: 0, b: 4.5, text: 'Dashboard: ringkasan batch di perangkat ini' },
      { a: 4.5, b: 14, text: 'Prakiraan cuaca 7 hari · data Open-Meteo' },
    ],
  },
  {
    n: 6,
    label: '6 · Your batches',
    dur: 14,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.dashCards,
        a: 0,
        b: 5,
        cams: [
          { t: 0, cx: 318, cy: 128, w: 780 },
          { t: 5, cx: 318, cy: 128, w: 720 },
        ],
        hl: [{ a: 1, b: 4.6, x: 0, y: 75, w: 636, h: 175 }],
      },
      {
        shot: SHOTS.dashCharts,
        a: 5 - F,
        b: 14,
        cams: [
          { t: 4.5, cx: 640, cy: 188, w: 1280 },
          { t: 8.5, cx: 640, cy: 188, w: 1280 },
          { t: 11, cx: 1060, cy: 188, w: 700 },
          { t: 14, cx: 1060, cy: 188, w: 700 },
        ],
        hl: [{ a: 11, b: 13.8, x: 870, y: 8, w: 410, h: 360 }],
      },
    ],
    captions: [
      { a: 0, b: 5, text: 'Batch yang sudah dianalisis' },
      { a: 5, b: 10.5, text: 'Skor kualitas per batch' },
      { a: 10.5, b: 14, text: 'Sebaran tingkat risiko' },
    ],
  },
  {
    n: 7,
    label: '7 · Kondisi, analisis terbaru, kalender',
    dur: 14,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.dashLower,
        a: 0,
        b: 14,
        cams: [
          { t: 0, cx: 640, cy: 200, w: 1280 },
          { t: 4, cx: 640, cy: 200, w: 1280 },
          { t: 5.5, cx: 640, cy: 470, w: 1280 },
          { t: 9, cx: 640, cy: 470, w: 1280 },
          { t: 10.5, cx: 640, cy: 900, w: 1280 },
          { t: 14, cx: 640, cy: 900, w: 1280 },
        ],
        hl: [
          { a: 0.5, b: 4, x: 0, y: 10, w: 1280, h: 245 },
          { a: 5.6, b: 9, x: 0, y: 280, w: 1280, h: 365 },
          { a: 10.6, b: 13.8, x: 0, y: 672, w: 1280, h: 508 },
        ],
        cursor: [
          { t: 5.8, x: 1000, y: 560 },
          { t: 8.4, x: 560, y: 420 },
          { t: 11, x: 260, y: 970 },
          { t: 14, x: 260, y: 970 },
        ],
      },
    ],
    captions: [
      { a: 0, b: 5, text: 'Kondisi cabai yang terdeteksi' },
      { a: 5, b: 10, text: 'Analisis terbaru & yang perlu perhatian' },
      { a: 10, b: 14, text: 'Kalender aktivitas' },
    ],
  },
  {
    n: 8,
    label: '8 · Scan langkah 1',
    dur: 14,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.scanEmpty,
        a: 0,
        b: 5,
        cams: [
          { t: 0, cx: 720, cy: 450, w: 1440 },
          { t: 2, cx: 720, cy: 450, w: 1440 },
          { t: 4.2, cx: 540, cy: 560, w: 1100 },
          { t: 5, cx: 540, cy: 560, w: 1100 },
        ],
        cursor: [
          { t: 1, x: 1150, y: 780 },
          { t: 3.8, x: 538, y: 684 },
          { t: 5, x: 538, y: 684 },
        ],
        clicks: [4.1],
        hl: [{ a: 2.6, b: 4.4, x: 175, y: 480, w: 730, h: 268 }],
      },
      {
        shot: SHOTS.scanForm,
        a: 5 - F,
        b: 10,
        cams: [
          { t: 4.5, cx: 520, cy: 640, w: 950 },
          { t: 10, cx: 520, cy: 700, w: 900 },
        ],
        hl: [{ a: 5.6, b: 9.6, x: 166, y: 768, w: 750, h: 180 }],
      },
      {
        shot: SHOTS.scanPhotos,
        a: 10 - F,
        b: 14,
        cams: [
          { t: 9.5, cx: 1060, cy: 520, w: 820 },
          { t: 14, cx: 1060, cy: 520, w: 820 },
        ],
        hl: [{ a: 10.4, b: 13.8, x: 976, y: 380, w: 300, h: 26 }],
      },
    ],
    captions: [
      { a: 0, b: 5, text: 'Langkah 1 · Unggah foto batch' },
      { a: 5, b: 14, text: 'Tiga foto ditambahkan', tag: 'contoh foto sampel' },
    ],
  },
  {
    n: 9,
    label: '9 · Scan langkah 2',
    dur: 10,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.scanForm,
        a: 0,
        b: 10,
        cams: [
          { t: 0, cx: 540, cy: 900, w: 1200 },
          { t: 1.6, cx: 540, cy: 1230, w: 1000 },
          { t: 10, cx: 540, cy: 1240, w: 980 },
        ],
        cursor: [
          { t: 1.2, x: 860, y: 1040 },
          { t: 3.6, x: 464, y: 1242 },
          { t: 5.8, x: 464, y: 1242 },
          { t: 7.4, x: 494, y: 1366 },
          { t: 10, x: 494, y: 1366 },
        ],
        clicks: [3.9],
        hl: [
          { a: 1.8, b: 2.9, x: 172, y: 1090, w: 240, h: 80 },
          { a: 3.0, b: 6.0, x: 172, y: 1185, w: 500, h: 85 },
          { a: 6.2, b: 9.8, x: 172, y: 1292, w: 735, h: 150 },
        ],
      },
    ],
    captions: [{ a: 0, b: 10, text: 'Langkah 2 · Detail batch: jumlah & tanggal panen' }],
  },
  {
    n: 10,
    label: '10 · Scan langkah 3',
    dur: 10,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.scanForm,
        a: 0,
        b: 10,
        cams: [
          { t: 0, cx: 540, cy: 1240, w: 980 },
          { t: 1.6, cx: 540, cy: 1680, w: 1000 },
          { t: 10, cx: 540, cy: 1690, w: 980 },
        ],
        cursor: [
          { t: 0, x: 494, y: 1366 },
          { t: 3, x: 226, y: 1646 },
          { t: 5.4, x: 226, y: 1646 },
          { t: 7, x: 488, y: 1786 },
          { t: 10, x: 488, y: 1786 },
        ],
        hl: [
          { a: 1.8, b: 5.4, x: 172, y: 1598, w: 700, h: 112 },
          { a: 5.8, b: 9.8, x: 366, y: 1740, w: 350, h: 70 },
        ],
      },
    ],
    captions: [{ a: 0, b: 10, text: 'Langkah 3 · Kondisi penyimpanan' }],
  },
  {
    n: 11,
    label: '11 · Langkah 4 & Analyze',
    dur: 6,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.scanForm,
        a: 0,
        b: 2.6,
        cams: [
          { t: 0, cx: 540, cy: 1690, w: 980 },
          { t: 1.2, cx: 540, cy: 1980, w: 1000 },
          { t: 2.6, cx: 540, cy: 1990, w: 1000 },
        ],
        hl: [{ a: 1.0, b: 2.5, x: 166, y: 1888, w: 760, h: 230 }],
      },
      {
        shot: SHOTS.scanForm,
        a: 2.6 - F,
        b: 6,
        cams: [
          { t: 2.1, cx: 1080, cy: 520, w: 820 },
          { t: 6, cx: 1100, cy: 560, w: 760 },
        ],
        cursor: [
          { t: 2.6, x: 1200, y: 800 },
          { t: 4.2, x: 1124, y: 682 },
          { t: 6, x: 1124, y: 682 },
        ],
        clicks: [4.5],
        hl: [{ a: 3.2, b: 6, x: 980, y: 652, w: 292, h: 60 }],
      },
    ],
    captions: [
      { a: 0, b: 2.6, text: 'Langkah 4 · Catatan (opsional)' },
      { a: 2.6, b: 6, text: 'Analyze batch' },
    ],
  },
  {
    n: 12,
    label: '12 · Hasil deteksi',
    dur: 14,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.resHero,
        a: 0,
        b: 3.4,
        cams: [
          { t: 0, cx: 576, cy: 140, w: 1300 },
          { t: 3.4, cx: 576, cy: 140, w: 1200 },
        ],
      },
      {
        shot: SHOTS.resDetect,
        a: 3.4 - F,
        b: 14,
        cams: [
          { t: 2.9, cx: 576, cy: 480, w: 1152 },
          { t: 6, cx: 576, cy: 480, w: 1152 },
          { t: 8, cx: 576, cy: 470, w: 1152 },
          { t: 10, cx: 576, cy: 470, w: 1152 },
          { t: 12, cx: 576, cy: 1290, w: 1152 },
          { t: 14, cx: 576, cy: 1290, w: 1152 },
        ],
        hl: [
          { a: 4.2, b: 6, x: 0, y: 90, w: 1152, h: 30 },
          { a: 8.2, b: 10, x: 591, y: 325, w: 532, h: 235 },
          { a: 12.2, b: 13.9, x: 29, y: 1199, w: 532, h: 235 },
        ],
      },
    ],
    captions: [
      { a: 0, b: 3.4, text: 'Hasil analisis batch' },
      { a: 3.4, b: 14, text: 'Setiap cabai diberi kotak dan kondisi', tag: 'contoh foto sampel' },
    ],
  },
  {
    n: 13,
    label: '13 · Kualitas & risiko',
    dur: 12,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.resCards,
        a: 0,
        b: 4.5,
        cams: [
          { t: 0, cx: 430, cy: 122, w: 980 },
          { t: 4.5, cx: 430, cy: 122, w: 920 },
        ],
        hl: [{ a: 1.2, b: 4.3, x: 588, y: 0, w: 272, h: 245 }],
      },
      {
        shot: SHOTS.resRisk,
        a: 4.5 - F,
        b: 12,
        cams: [
          { t: 4, cx: 576, cy: 300, w: 1152 },
          { t: 7.4, cx: 576, cy: 300, w: 1152 },
          { t: 9.2, cx: 576, cy: 720, w: 1152 },
          { t: 12, cx: 576, cy: 720, w: 1152 },
        ],
        hl: [
          { a: 4.8, b: 7.4, x: 0, y: 20, w: 1152, h: 350 },
          { a: 9.4, b: 11.8, x: 0, y: 398, w: 1152, h: 625 },
        ],
      },
    ],
    captions: [
      { a: 0, b: 4.5, text: 'Kualitas dan risiko batch' },
      { a: 4.5, b: 9, text: 'Faktor risiko dijelaskan' },
      { a: 9, b: 12, text: 'Prakiraan risiko 7 hari · data Open-Meteo' },
    ],
  },
  {
    n: 14,
    label: '14 · Review manual',
    dur: 9,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.resDetect,
        a: 0,
        b: 5.075,
        fade: 0.125,
        cams: [
          { t: 0, cx: 862, cy: 775, w: 590 },
          { t: 5.2, cx: 862, cy: 780, w: 580 },
        ],
        cursor: [
          { t: 0.6, x: 1110, y: 950 },
          { t: 2.4, x: 1015, y: 725 },
          { t: 3.6, x: 1015, y: 725 },
          { t: 5.2, x: 905, y: 905 },
        ],
        hl: [
          { a: 0.6, b: 3.4, x: 595, y: 610, w: 525, h: 230 },
          { a: 3.6, b: 5.2, x: 595, y: 880, w: 525, h: 50 },
        ],
      },
      {
        shot: SHOTS.resActions,
        a: 5.325,
        b: 9,
        fade: 0.125,
        cams: [
          { t: 4.7, cx: 576, cy: 360, w: 1152 },
          { t: 9, cx: 576, cy: 420, w: 1152 },
        ],
      },
    ],
    captions: [
      { a: 0, b: 5.2, text: 'Koreksi manual: ubah label atau tambah kotak' },
      { a: 5.2, b: 9, text: 'Rekomendasi tindakan per kondisi' },
    ],
  },
  {
    n: 15,
    label: '15 · Live (kondisi awal)',
    dur: 10,
    kind: 'screen',
    segs: [
      {
        shot: SHOTS.live,
        a: 0,
        b: 10,
        cams: [
          { t: 0, cx: 720, cy: 450, w: 1440 },
          { t: 2, cx: 720, cy: 450, w: 1440 },
          { t: 4, cx: 720, cy: 380, w: 1150 },
          { t: 6.4, cx: 720, cy: 380, w: 1150 },
          { t: 8.4, cx: 720, cy: 600, w: 1150 },
          { t: 10, cx: 720, cy: 600, w: 1150 },
        ],
        cursor: [
          { t: 6.6, x: 1050, y: 860 },
          { t: 8.8, x: 728, y: 800 },
          { t: 10, x: 728, y: 800 },
        ],
        hl: [
          { a: 2.6, b: 6.2, x: 222, y: 336, w: 990, h: 102 },
          { a: 8.4, b: 10, x: 650, y: 772, w: 150, h: 52 },
        ],
      },
    ],
    captions: [{ a: 0, b: 10, text: 'Live: cek cabai langsung dengan kamera' }],
  },
  { n: 16, label: '16 · History (laptop 3D)', dur: 10, kind: 'laptop', captions: [{ a: 0.6, b: 10, text: 'Riwayat batch tersimpan di perangkat' }] },
  { n: 17, label: '17 · Mockup HP 3D', dur: 7, kind: 'phone', captions: [{ a: 0.6, b: 7, text: 'Bisa dibuka di HP dan laptop' }] },
  { n: 18, label: '18 · Logo penutup', dur: 5, kind: 'outro' },
];

export interface TimedSceneV2 extends SceneV2 {
  start: number;
  end: number;
}

export const SCENES_V2: TimedSceneV2[] = (() => {
  let at = 0;
  return DEFS.map((d) => {
    const s = { ...d, start: at, end: at + d.dur };
    at += d.dur;
    return s;
  });
})();

export const TOTAL_V2 = SCENES_V2[SCENES_V2.length - 1].end;
export const SCENE_FADE = 0.6;
export const URL_TEXT = 'circulens-xi.vercel.app';

export const sceneAtV2 = (t: number) => SCENES_V2.find((s) => t >= s.start && t < s.end) ?? SCENES_V2[SCENES_V2.length - 1];
