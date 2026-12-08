// Frame-accurate renderer: drives index.html in headless Chromium, pipes JPEG frames into ffmpeg.
// node render.mjs stills 1.2,3.4            -> out/still_<t>.png
// node render.mjs video [workers]          -> out/video_noaudio.mp4
import { chromium } from 'playwright';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
const here = path.dirname(new URL(import.meta.url).pathname);
const FPS = 60;
const cue = JSON.parse(fs.readFileSync(path.join(here, '../music/hantavirus/cue_sheet.json')));
const DURATION = cue.duration_s;

async function page(browser) {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if (m.type() === 'error') console.error('PAGE:', m.text()); });
  p.on('pageerror', e => console.error('PAGEERR:', e.message));
  await p.goto('file://' + path.join(here, 'index.html'));
  await p.evaluate(async (d) => { await window.init(d); }, { kicks: cue.kick_times_s, duration: DURATION });
  return p;
}
const mode = process.argv[2];
if (mode === 'stills') {
  const ts = process.argv[3].split(',').map(Number);
  const b = await chromium.launch();
  const p = await page(b);
  for (const t of ts) {
    const url = await p.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', .9); }, t);
    fs.writeFileSync(path.join(here, 'out', `still_${t.toFixed(2)}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
} else if (mode === 'video') {
  const workers = +(process.argv[4] || process.argv[3] || 4);
  const total = Math.round(DURATION * FPS);
  const per = Math.ceil(total / workers);
  const t0 = Date.now();
  const jobs = [];
  for (let w = 0; w < workers; w++) {
    const a = w * per, z = Math.min(total, a + per);
    jobs.push((async () => {
      const b = await chromium.launch();
      const p = await page(b);
      const out = path.join(here, 'out', `seg${w}.mp4`);
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS), out]);
      for (let f = a; f < z; f++) {
        const url = await p.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', .95); }, f / FPS);
        const buf = Buffer.from(url.split(',')[1], 'base64');
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if (w === 0 && (f - a) % 120 === 0) console.log(`w0 ${f - a}/${z - a}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      }
      ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
    })());
  }
  await Promise.all(jobs);
  const list = path.join(here, 'out', 'segs.txt');
  fs.writeFileSync(list, Array.from({ length: workers }, (_, w) => `file 'seg${w}.mp4'`).join('\n'));
  await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', path.join(here, 'out', 'video_noaudio.mp4')], { stdio: 'inherit' }).on('close', r));
  console.log('done in', ((Date.now() - t0) / 1000).toFixed(0), 's');
}
