#!/usr/bin/env node
/**
 * Frame-exact, resumable render of /promo?v=2 (silent UI walkthrough) — v3 output.
 * 1920x1080, H.264, 30 fps, no audio stream.
 *
 *   node scripts/render-promo-v3.mjs
 *
 * 1. Frames → promo-assets/derived/frames-v3/f00000.jpg … (tmp + rename; resumes
 *    from the first missing frame).
 * 2. Encode (libx264 veryfast, crf 20, yuv420p, +faststart, -an) →
 *    promo-assets/output/CircuLens-Promo-v3.partial.mp4, progress logged.
 * 3. ffprobe check (h264, 1920x1080, 30/1, frame count, no audio, duration).
 *    Only then renamed to CircuLens-Promo-v3.mp4. Never overwrites a final file.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, writeFileSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpegPath from 'ffmpeg-static';
import ffprobe from 'ffprobe-static';

const FPS = 30;
const DURATION = 180; // must match TOTAL_V2 in src/promo/v2/timelineV2.ts (checked at runtime)
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.resolve(root, '../promo-assets/output');
const framesDir = path.resolve(root, '../promo-assets/derived/frames-v3');
const finalOut = path.join(outDir, 'CircuLens-Promo-v3.mp4');
const partialOut = path.join(outDir, 'CircuLens-Promo-v3.partial.mp4');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const frameFile = (i) => path.join(framesDir, `f${String(i).padStart(5, '0')}.jpg`);
const TOTAL = Math.round(DURATION * FPS);

if (existsSync(finalOut)) {
  log(`Refusing to overwrite ${finalOut}`);
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
mkdirSync(framesDir, { recursive: true });

async function renderFrames() {
  let first = 0;
  while (first < TOTAL && existsSync(frameFile(first))) first++;
  if (first >= TOTAL) {
    log(`All ${TOTAL} frames already on disk.`);
    return;
  }
  log(`Resuming at frame ${first}/${TOTAL} (t=${(first / FPS).toFixed(2)}s)`);
  const { createServer } = await import('vite');
  const { chromium } = await import('playwright');
  const server = await createServer({ root, logLevel: 'error', server: { port: 5194, strictPort: false } });
  await server.listen();
  const url = `${server.resolvedUrls.local[0].replace(/\/$/, '')}/promo?v=2&render=1`;
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--hide-scrollbars'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => log(`[page] ${e.message}`));
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => !!window.__promo, null, { timeout: 60000 });
  await page.evaluate(() => window.__promo.ready);
  const dur = await page.evaluate(() => window.__promo.duration);
  if (Math.abs(dur - DURATION) > 1e-6) throw new Error(`timeline is ${dur}s, script expects ${DURATION}s`);

  const started = Date.now();
  for (let i = first; i < TOTAL; i++) {
    if (existsSync(frameFile(i))) continue;
    await page.evaluate((x) => window.__promo.setTime(x), i / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
    writeFileSync(`${frameFile(i)}.tmp`, buf);
    renameSync(`${frameFile(i)}.tmp`, frameFile(i));
    const done = i - first + 1;
    if (done % 150 === 0 || i === TOTAL - 1) {
      const el = (Date.now() - started) / 1000;
      const eta = (el / done) * (TOTAL - i - 1);
      log(`frame ${i + 1}/${TOTAL}  t=${(i / FPS).toFixed(1)}s  ${((100 * (i + 1)) / TOTAL).toFixed(1)}%  eta ${Math.floor(eta / 60)}m${Math.round(eta % 60)}s`);
    }
  }
  await browser.close();
  await server.close();
}

function encode() {
  if (existsSync(partialOut)) unlinkSync(partialOut); // own incomplete output from an earlier attempt
  log('Encoding …');
  return new Promise((res, rej) => {
    const ff = spawn(
      ffmpegPath,
      [
        '-hide_banner', '-loglevel', 'error', '-y', '-nostats', '-progress', 'pipe:1',
        '-framerate', String(FPS), '-i', path.join(framesDir, 'f%05d.jpg'),
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS),
        '-an', '-movflags', '+faststart',
        '-f', 'mp4', partialOut,
      ],
      { stdio: ['ignore', 'pipe', 'inherit'] },
    );
    let lastLogged = -1;
    ff.stdout.on('data', (d) => {
      const m = /frame=(\d+)/.exec(d.toString());
      if (!m) return;
      const f = Number(m[1]);
      if (f - lastLogged >= 300 || f >= TOTAL) {
        lastLogged = f;
        log(`encode ${f}/${TOTAL}  ${((100 * f) / TOTAL).toFixed(1)}%`);
      }
    });
    ff.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exit ${c}`))));
  });
}

function verify(file) {
  const r = spawnSync(ffprobe.path, ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffprobe failed: ${r.stderr}`);
  const j = JSON.parse(r.stdout);
  const v = j.streams.find((s) => s.codec_type === 'video');
  const a = j.streams.find((s) => s.codec_type === 'audio');
  const dur = Number(j.format.duration);
  const problems = [];
  if (!v || v.codec_name !== 'h264') problems.push('video not h264');
  if (v && (v.width !== 1920 || v.height !== 1080)) problems.push(`size ${v.width}x${v.height}`);
  if (v && v.r_frame_rate !== '30/1') problems.push(`fps ${v.r_frame_rate}`);
  if (v && Number(v.nb_frames) !== TOTAL) problems.push(`frames ${v.nb_frames} != ${TOTAL}`);
  if (a) problems.push('unexpected audio stream');
  if (Math.abs(dur - DURATION) > 0.05) problems.push(`duration ${dur} != ${DURATION}`);
  log(`ffprobe: ${dur.toFixed(3)}s, ${v?.codec_name} ${v?.width}x${v?.height} ${v?.r_frame_rate} (${v?.nb_frames} frames), audio: ${a ? a.codec_name : 'none'}`);
  if (problems.length) throw new Error(`verification failed: ${problems.join('; ')}`);
}

try {
  log(`Target ${finalOut} · ${TOTAL} frames`);
  await renderFrames();
  for (let i = 0; i < TOTAL; i++) if (!existsSync(frameFile(i))) throw new Error(`missing frame ${i}`);
  await encode();
  verify(partialOut);
  renameSync(partialOut, finalOut);
  log(`DONE ${finalOut}`);
} catch (e) {
  log(`FAILED: ${e.message}`);
  process.exit(1);
}
