// node tools/labseq.js page.html#hash outdir t0 dt n : render n frames of a lab page to outdir/t<time>.png
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [,, page, out, t0, dt, n] = process.argv; const [f, h] = page.split('#'); fs.mkdirSync(out, { recursive: true });
  for (const x of fs.readdirSync(out)) fs.unlinkSync(out + '/' + x);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + require('path').resolve(f) + (h ? '#' + h : '')); await p.evaluate(async () => { await window.ready; });
  for (let i = 0; i < +n; i++) { const t = (+t0 + i * +dt).toFixed(3); await p.evaluate(tt => window.renderFrame(tt), +t); await (await p.$('canvas')).screenshot({ path: `${out}/t${t}.png` }); }
  await b.close(); })();
