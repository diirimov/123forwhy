// node tools/hv_stills.js PAGE[?query] OUTDIR t1 t2 ...  -> OUTDIR/s_<t padded>.png (one browser, many frames)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const [,, page, out, ...ts] = process.argv; fs.mkdirSync(out, { recursive: true });
  const [file, q] = page.split('?');
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  await p.goto('file://' + path.resolve(file) + (q ? '?' + q : '')); await p.evaluate(async () => { await window.ready; });
  const cv = await p.$('canvas');
  for (const t of ts) { const t0 = Date.now(); await p.evaluate(tt => window.renderFrame(tt), parseFloat(t));
    await cv.screenshot({ path: path.join(out, 's_' + parseFloat(t).toFixed(3).padStart(7, '0') + '.png') }); if (process.env.TIMING) console.log(t, Date.now() - t0, 'ms'); }
  await b.close(); })();
