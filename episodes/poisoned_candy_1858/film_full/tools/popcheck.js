// node tools/popcheck.js A B [out.json|-] [page.html]   renders frames [A, B) of film.html at 1/4 size and lists sudden jumps between
// neighbouring frames that are not cuts (a drawing popping in, a limb swapping), plus runs of frozen frames.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  await require('./_slot.js')(); const [,, a = '0', b = '900', out, page = 'film.html'] = process.argv; const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.setDefaultTimeout(0);
  p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + path.resolve(page) + (/film\.html$/.test(page) ? `#${a / 60},${b / 60}` : ''));
  const D = await p.evaluate(async ([a, b]) => { await window.ready; const c = document.getElementById('c'), s = document.createElement('canvas'); s.width = 270; s.height = 480; const x = s.getContext('2d', { willReadFrequently: true }); let prev = null; const D = [];
    for (let f = a; f < b; f++) { window.renderFrame(f / 60); x.drawImage(c, 0, 0, 270, 480); const d = x.getImageData(0, 0, 270, 480).data; if (prev) { let sum = 0, big = 0; for (let i = 0; i < d.length; i += 4) { const v = Math.abs(d[i] - prev[i]) + Math.abs(d[i + 1] - prev[i + 1]) + Math.abs(d[i + 2] - prev[i + 2]); sum += v; if (v > 90) big++; } D.push([f, +(sum / (270 * 480 * 3)).toFixed(3), big]); } prev = d; } return D; }, [+a, +b]);
  const CUTS = await p.evaluate(() => SH.map(q => Math.ceil(q.a * 60 - 0.01))); await br.close(); if (out && out !== '-') fs.writeFileSync(out, JSON.stringify(D));
  const med = i => { const w = D.slice(Math.max(0, i - 6), i + 7).map(q => q[2]).sort((x, y) => x - y); return w[w.length >> 1]; };
  const spikes = D.map((q, i) => [q[0], q[1], q[2], med(i)]).filter(([f, m, big, md]) => big > 900 && big > md * 2.2 + 500 && !CUTS.some(k => Math.abs(k - f) <= 1));
  console.log('spikes (frame, mean diff, changed pixels, local median):'); for (const s of spikes) console.log(' ', s.join(' '));
  let run = 0; const frozen = []; for (const [f, m] of D) { if (m < 0.05) run++; else { if (run >= 8) frozen.push([f - run, run]); run = 0; } } if (run >= 8) frozen.push([D[D.length - 1][0] - run + 1, run]);
  console.log('still stretches (start frame, length):', JSON.stringify(frozen));
})();
