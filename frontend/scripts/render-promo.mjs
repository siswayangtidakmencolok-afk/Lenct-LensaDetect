#!/usr/bin/env node
/**
 * Frame-exact, resumable render of /promo to MP4 (1920x1080, H.264 + AAC, 30 fps).
 *
 *   node scripts/render-promo.mjs            render missing frames, then encode + verify
 *   node scripts/render-promo.mjs --version 2   target CircuLens-Promo-v2.mp4 (default 1)
 *
 * 1. Frames: window.__promo.setTime(i / 30) → JPEG → promo-assets/derived/frames/f00000.jpg …
 *    Each frame is written to *.tmp and renamed, so every file on disk is complete.
 *    Re-running continues from the first missing frame.
 * 2. Encode: frames + narration-full.mp3 (untouched, padded with silence for the
 *    closing pause) → CircuLens-Promo-vN.partial.mp4.
 * 3. ffprobe check (duration, 1920x1080, h264 30 fps, aac). Only then is the file
 *    renamed to CircuLens-Promo-vN.mp4. A final-named file is never invalid and is
 *    never overwritten.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, writeFileSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpegPath from 'ffmpeg-static';
import ffprobe from 'ffprobe-static';

const FPS = 30;
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.resolve(root, '../promo-assets/output');
const framesDir = path.resolve(root, '../promo-assets/derived/frames');
const narration = path.resolve(root, 'public/promo-media/narration-full.mp3');
const NARRATION_DURATION = 331.311;
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const version = Number(args.version ?? 1);
const finalOut = path.join(outDir, `CircuLens-Promo-v${version}.mp4`);
const partialOut = path.join(outDir, `CircuLens-Promo-v${version}.partial.mp4`);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);

if (existsSync(finalOut)) {
  log(`Refusing to overwrite ${finalOut}`);
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
mkdirSync(framesDir, { recursive: true });
const frameFile = (i) => path.join(framesDir, `f${String(i).padStart(5, '0')}.jpg`);

/* ------------------------------------------------------------ 1. frames */

async function renderFrames(total) {
  let first = 0;
  while (first < total && existsSync(frameFile(first))) first++;
  if (first >= total) {
    log(`All ${total} frames already on disk.`);
    return;
  }
  log(`Resuming at frame ${first}/${total} (t=${(first / FPS).toFixed(2)}s)`);

  const { createServer } = await import('vite');
  const { chromium } = await import('playwright');
  const server = await createServer({ root, logLevel: 'error', server: { port: 5199, strictPort: false } });
  await server.listen();
  const url = `${server.resolvedUrls.local[0].replace(/\/$/, '')}/promo?render=1`;
  // Hardware WebGL (ANGLE/D3D11). Output is frame-exact because every frame is set and awaited.
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required', '--hide-scrollbars'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => log(`[page] ${e.message}`));
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => !!window.__promo, null, { timeout: 60000 });
  await page.evaluate(() => window.__promo.ready);

  const started = Date.now();
  for (let i = first; i < total; i++) {
    if (existsSync(frameFile(i))) continue;
    await page.evaluate((x) => window.__promo.setTime(x), i / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
    const tmp = `${frameFile(i)}.tmp`;
    writeFileSync(tmp, buf);
    renameSync(tmp, frameFile(i));
    const done = i - first + 1;
    if (done % 150 === 0 || i === total - 1) {
      const el = (Date.now() - started) / 1000;
      const eta = (el / done) * (total - i - 1);
      log(`frame ${i + 1}/${total}  t=${(i / FPS).toFixed(1)}s  ${((100 * (i + 1)) / total).toFixed(1)}%  eta ${Math.floor(eta / 60)}m${Math.round(eta % 60)}s`);
    }
  }
  await browser.close();
  await server.close();
}

/* ------------------------------------------------------------ 2. encode */

function encode(total) {
  // Pad the narration with silence to exactly the video length. (apad + -shortest
  // truncated the audio ~6.8 s early in v1, so the length is set explicitly.)
  const dur = (total / FPS).toFixed(3);
  if (existsSync(partialOut)) unlinkSync(partialOut); // our own incomplete output from an earlier attempt
  log('Encoding …');
  return new Promise((res, rej) => {
    const ff = spawn(
      ffmpegPath,
      [
        '-hide_banner', '-loglevel', 'error', '-y',
        '-framerate', String(FPS), '-i', path.join(framesDir, 'f%05d.jpg'),
        '-i', narration,
        '-map', '0:v', '-map', '1:a',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS),
        '-c:a', 'aac', '-b:a', '192k', '-af', `apad=whole_dur=${dur}`, '-t', dur,
        '-movflags', '+faststart',
        '-f', 'mp4', partialOut,
      ],
      { stdio: ['ignore', 'inherit', 'inherit'] },
    );
    ff.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exit ${c}`))));
  });
}

/* ------------------------------------------------------------ 3. verify */

function verify(file, total) {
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
  if (v && Math.abs(Number(v.nb_frames) - total) > 1) problems.push(`frames ${v.nb_frames} != ${total}`);
  if (!a || a.codec_name !== 'aac') problems.push('audio not aac');
  if (!(dur >= NARRATION_DURATION)) problems.push(`duration ${dur} < narration ${NARRATION_DURATION}`);
  log(`ffprobe: ${dur.toFixed(3)}s, ${v?.codec_name} ${v?.width}x${v?.height} ${v?.r_frame_rate} (${v?.nb_frames} frames), ${a?.codec_name} ${a?.sample_rate}Hz`);
  if (problems.length) throw new Error(`verification failed: ${problems.join('; ')}`);
}

/* ------------------------------------------------------------ main */

try {
  const total = Math.ceil((NARRATION_DURATION + 1.5) * FPS);
  log(`Target ${finalOut} · ${total} frames`);
  await renderFrames(total);
  for (let i = 0; i < total; i++) if (!existsSync(frameFile(i))) throw new Error(`missing frame ${i}`);
  await encode(total);
  verify(partialOut, total);
  renameSync(partialOut, finalOut);
  log(`DONE ${finalOut}`);
} catch (e) {
  log(`FAILED: ${e.message}`);
  process.exit(1);
}
