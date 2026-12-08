// node tools/clip.js PAGE T0 T1 FPS OUTDIR [STRIP_EVERY]
// Renders an animated preview: OUTDIR/clip.mp4 (540x960, with the soundtrack) + every Nth frame as JPEG for a filmstrip.
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const fs = require('fs');
(async () => {
  const [,, page, a, b, fpsS, out, everyS = '4'] = process.argv; const t0 = +a, t1 = +b, fps = +fpsS, every = +everyS;
  fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (f.startsWith('f_')) fs.unlinkSync(path.join(out, f));
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', er => console.log('ERR', er.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto('file://' + path.resolve(page)); await p.evaluate(async () => { await window.ready; });
  const audio = path.resolve(__dirname, '../../forgotten_gods_v4/FORGOTTEN_GODS_V4_FULL.wav');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-ss', String(t0), '-i', audio,
    '-map', '0:v', '-map', '1:a', '-vf', 'scale=540:960', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', path.join(out, 'clip.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round((t1 - t0) * fps); const st = Date.now();
  for (let i = 0; i < n; i++) {
    const t = t0 + i / fps;
    const url = await p.evaluate(tt => { window.renderFrame(tt); return document.getElementById('c').toDataURL('image/jpeg', 0.85); }, t);
    const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (i % every === 0) fs.writeFileSync(path.join(out, `f_${t.toFixed(3).padStart(7, '0')}.jpg`), buf);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close();
  console.log('clip', out, n, 'frames', ((Date.now() - st) / n).toFixed(0), 'ms/frame');
})();
