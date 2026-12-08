/**
 * Promo timeline.
 *
 * Every animation in the promo is a pure function of time `t` (seconds). The time
 * comes from a `TimeSource`. Today that is `InternalClock`; once a voiceover is
 * approved, an `AudioClock` reading `audio.currentTime` can be swapped in without
 * touching any scene code.
 *
 * Scene start/end times are absolute seconds on the narration audio (see SCENES).
 */

export interface TimeSource {
  /** Current playback position in seconds. */
  now(): number;
  play(): void;
  pause(): void;
  seek(seconds: number): void;
  readonly playing: boolean;
}

/** Wall-clock based source used while no voiceover is available. */
export class InternalClock implements TimeSource {
  private offset = 0;
  private startedAt: number | null = null;

  constructor(private readonly duration: number) {}

  get playing(): boolean {
    return this.startedAt !== null;
  }

  now(): number {
    const t = this.startedAt === null ? this.offset : this.offset + (performance.now() - this.startedAt) / 1000;
    return Math.min(t, this.duration);
  }

  play(): void {
    if (this.startedAt !== null) return;
    if (this.offset >= this.duration) this.offset = 0;
    this.startedAt = performance.now();
  }

  pause(): void {
    if (this.startedAt === null) return;
    this.offset = this.now();
    this.startedAt = null;
  }

  seek(seconds: number): void {
    this.offset = Math.max(0, Math.min(seconds, this.duration));
    if (this.startedAt !== null) this.startedAt = performance.now();
  }
}

/**
 * Narration-driven clock: time is `audio.currentTime`, so every scene stays locked
 * to the voice. After the audio ends the clock keeps running on wall time for the
 * closing pause (TAIL).
 */
export class AudioClock implements TimeSource {
  private tailFrom: number | null = null;
  private tailOffset = 0;

  constructor(private readonly audio: HTMLAudioElement, private readonly duration: number) {
    audio.addEventListener('ended', () => {
      this.tailOffset = 0;
      this.tailFrom = performance.now();
    });
  }

  private get audioEnd(): number {
    return Number.isFinite(this.audio.duration) ? this.audio.duration : this.duration;
  }

  get playing(): boolean {
    return this.tailFrom !== null || !this.audio.paused;
  }

  now(): number {
    if (this.tailFrom !== null) {
      return Math.min(this.audioEnd + this.tailOffset + (performance.now() - this.tailFrom) / 1000, this.duration);
    }
    if (this.tailOffset > 0) return Math.min(this.audioEnd + this.tailOffset, this.duration);
    return this.audio.currentTime;
  }

  play(): void {
    if (this.now() >= this.duration) this.seek(0);
    if (this.tailOffset > 0) {
      this.tailFrom = performance.now();
      return;
    }
    void this.audio.play().catch(() => undefined);
  }

  pause(): void {
    if (this.tailFrom !== null) {
      this.tailOffset = this.now() - this.audioEnd;
      this.tailFrom = null;
    }
    this.audio.pause();
  }

  seek(seconds: number): void {
    const s = Math.max(0, Math.min(seconds, this.duration));
    const wasPlaying = this.playing;
    this.tailFrom = null;
    if (s >= this.audioEnd) {
      this.audio.pause();
      this.tailOffset = s - this.audioEnd;
      if (wasPlaying) this.tailFrom = performance.now();
    } else {
      this.tailOffset = 0;
      this.audio.currentTime = s;
      if (wasPlaying && this.audio.paused) void this.audio.play().catch(() => undefined);
    }
  }
}

export type SceneId =
  | 'logoIn'
  | 'flyThrough'
  | 'showcase'
  | 'logoOut'
  | 'title'
  | 'intro'
  | 'role'
  | 'annotate'
  | 'export'
  | 'purpose'
  | 'overview'
  | 'manual'
  | 'detect'
  | 'whyChili'
  | 'tech'
  | 'close';

export interface SceneDef {
  id: SceneId;
  label: string;
  duration: number;
  /** Transcript text covered by this scene — verbatim, for later voiceover sync. */
  narration: string;
}

const DEFS: SceneDef[] = [
  { id: 'logoIn', label: 'Logo 3D', duration: 0, narration: '' },
  { id: 'flyThrough', label: 'Transisi 3D', duration: 0, narration: '' },
  { id: 'showcase', label: 'Presenter · tampilan aplikasi', duration: 0, narration: '' },
  { id: 'logoOut', label: 'Logo 3D penutup', duration: 0, narration: '' },
  { id: 'title', label: '0 · Judul', duration: 3, narration: '' },
  {
    id: 'intro',
    label: '1 · Perkenalan',
    duration: 8,
    narration:
      'Halo semuanya, perkenalkan nama saya Fhazwan, dan saya merupakan bagian dari tim pengembangan CircuLens AI.',
  },
  {
    id: 'role',
    label: '2 · Peran',
    duration: 7,
    narration:
      'Dalam proyek ini, peran saya berfokus pada persiapan dataset dan anotasi data untuk pengembangan model artificial intelligence.',
  },
  {
    id: 'annotate',
    label: '3 · Anotasi',
    duration: 17,
    narration:
      'Saya membantu menambahkan gambar cabai ke platform anotasi, kemudian membuat label berdasarkan kondisi visual cabai. Saya juga memberikan bounding box pada setiap objek agar model dapat mempelajari lokasi dan kategori objek yang terdapat dalam gambar.',
  },
  {
    id: 'export',
    label: '4 · Ekspor & training',
    duration: 10,
    narration:
      'Setelah proses anotasi selesai, dataset diperiksa dan diekspor untuk digunakan dalam proses training dan evaluasi model. / mengenali kondisi cabai secara akurat.',
  },
  {
    id: 'purpose',
    label: '5 · Tujuan',
    duration: 10,
    narration:
      'Melalui CircuLens, kami ingin mengembangkan aplikasi berbasis computer vision yang membantu pengguna mendapatkan informasi awal mengenai kondisi cabai melalui gambar.',
  },
  {
    id: 'overview',
    label: '6 · Demo: Overview',
    duration: 16,
    narration:
      'Sekarang, saya akan menunjukkan bagaimana CircuLens bekerja melalui website yang telah kami kembangkan. Saat pengguna membuka CircuLens, pengguna akan melihat halaman Dashboard. Halaman ini menjadi titik awal untuk memahami aplikasi dan mengakses fitur-fitur utama yang tersedia.',
  },
  {
    id: 'manual',
    label: '7 · Tantangan petani',
    duration: 22,
    narration:
      'Salah satu tujuan utama CircuLens adalah membantu petani dalam proses pemeriksaan kondisi cabai. Dalam praktiknya, petani perlu memeriksa kondisi hasil panen sebelum melakukan penyortiran atau distribusi. Pemeriksaan secara manual dapat menjadi lebih menantang ketika jumlah cabai yang harus diperiksa cukup banyak.',
  },
  {
    id: 'detect',
    label: '8 · Lokasi & kategori',
    duration: 14,
    narration:
      'CircuLens menawarkan pendekatan berbasis computer vision untuk membantu mengenali kondisi visual cabai melalui gambar. Dengan menampilkan lokasi objek dan kategori kondisi yang terdeteksi, aplikasi ini dapat memberikan informasi awal yang membantu proses pemeriksaan dan penyortiran',
  },
  {
    id: 'whyChili',
    label: '9 · Kenapa cabai',
    duration: 13,
    narration:
      'Dengan memilih cabai, kami ingin memulai dari masalah pertanian yang spesifik dan relevan secara lokal, kemudian mengeksplorasi bagaimana teknologi AI dapat dikembangkan untuk membantu kebutuhan yang lebih luas.',
  },
  {
    id: 'tech',
    label: '10 · Teknologi',
    duration: 18,
    narration:
      'CircuLens dibangun menggunakan React, TypeScript, dan Vite untuk frontend, serta Python dan FastAPI untuk backend. Kami menggunakan YOLOv8 untuk mendeteksi kondisi cabai. Saat pengguna mengunggah gambar, gambar dikirim melalui API ke sistem AI untuk dianalisis.',
  },
  { id: 'close', label: '11 · Penutup', duration: 6, narration: 'terimakasih wassalamualaikum warahmatullahiwabarakatuh' },
];

export interface TimedScene extends SceneDef {
  start: number;
  end: number;
  /** Which presenter clip plays in the 3D phone during this scene, if any. */
  presenter?: PresenterId;
}

/* ------------------------------------------------------------------------- *
 * Narration-locked cues.
 *
 * Reference audio: promo-assets/derived/narration-full.mp3 = sound-voice.mpeg
 * followed by sound-voice(2).mpeg, concatenated losslessly (not re-encoded,
 * not trimmed, not sped up). All times below are seconds on that audio.
 *   sound-voice.mpeg      0.000 – 113.85
 *   sound-voice(2).mpeg 113.85 – 331.31
 * Pauses measured from RMS: 0–2.5, 62.5–68, 70.5–72.5, 97–98 (file 1).
 * ------------------------------------------------------------------------- */

export const NARRATION_DURATION = 331.311;
/** Closing pause after the narration ends. */
export const TAIL = 1.5;
export const TOTAL_DURATION = NARRATION_DURATION + TAIL;

export type PresenterId = 'demo1' | 'demo2';

/**
 * Presenter footage, muted, lip-synced to the narration. Offsets measured by
 * cross-correlating each clip's own audio with the narration file (10 ms grid):
 * demo-1 frame 0 ↔ sound-voice 0.09 s; demo-2 frame 0 ↔ sound-voice(2) 3.19 s.
 */
export const PRESENTERS: Record<PresenterId, { src: string; offset: number; duration: number }> = {
  demo1: { src: '/promo-media/demo-1.mp4', offset: 0.09, duration: 50.58 },
  demo2: { src: '/promo-media/demo-2.mp4', offset: 113.85 + 3.19, duration: 173.67 },
};

const byId = Object.fromEntries(DEFS.map((d) => [d.id, d])) as Record<SceneId, SceneDef>;
const cue = (id: SceneId, start: number, end: number, presenter?: PresenterId): TimedScene => ({
  ...byId[id],
  start,
  end,
  duration: end - start,
  presenter,
});

export const SCENES: TimedScene[] = [
  cue('logoIn', 0, 2.5),
  cue('title', 2.5, 10, 'demo1'),
  cue('role', 10, 17, 'demo1'),
  cue('annotate', 17, 36, 'demo1'),
  cue('export', 36, 50.6, 'demo1'),
  cue('purpose', 50.6, 62.5),
  cue('overview', 62.5, 80),
  cue('manual', 80, 97.5),
  cue('detect', 97.5, 113.85),
  cue('flyThrough', 113.85, 117.04),
  cue('showcase', 117.04, 290.7, 'demo2'),
  cue('whyChili', 290.7, 304),
  cue('tech', 304, 324),
  cue('close', 324, NARRATION_DURATION),
  cue('logoOut', NARRATION_DURATION, TOTAL_DURATION),
];

/** Overlap used for cross-fades between consecutive scenes. */
export const CROSSFADE = 0.7;

export function sceneAt(t: number): TimedScene {
  return SCENES.find((s) => t >= s.start && t < s.end) ?? SCENES[SCENES.length - 1];
}

/** Presenter clip active at narration time t (with its own video time), if any. */
export function presenterAt(t: number): { id: PresenterId; videoTime: number } | null {
  const s = sceneAt(t);
  if (!s.presenter) return null;
  const p = PRESENTERS[s.presenter];
  return { id: s.presenter, videoTime: Math.min(Math.max(t - p.offset, 0), p.duration - 0.05) };
}
