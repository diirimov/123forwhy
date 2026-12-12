// node render.js START END OUT.mp4 [page.html]
// Renders frames [START, END) at 60 fps from a page exposing window.ready and window.renderFrame(t) on <canvas id="c">,
// and pipes lossless PNG frames into x264 (CRF 15 master segment; re-encode the concatenation for delivery).
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const [,, a, b, out, page = 'index.html'] = process.argv; const s = +a, e = +b;
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', er => console.log('ERR', er.message));
  await p.goto('file://' + path.resolve(page));
  await p.evaluate(async () => { await window.ready; });
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-tune', 'grain', '-x264-params', 'keyint=60', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = s; f < e; f++) {
    const url = await p.evaluate(t => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/png'); }, f / 60);
    const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - s) % 120 === 0) console.log(out, f, ((Date.now() - t0) / (f - s + 1)).toFixed(0), 'ms/frame');
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close();
  console.log('done', out, ((Date.now() - t0) / 1000).toFixed(0), 's');
})();
