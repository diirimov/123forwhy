// node tools/stills2.js page.html outdir t1 t2 ... : like stills.js; env PRE = JS run in the page after ready (lab tweaks),
// CROP = "x,y,w,h" saves only that region, TAG = filename prefix
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => { const [,, page, out, ...ts] = process.argv; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if (m.type() === 'error' || process.env.LOG) console.log('console:', m.text()); }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(page)); await p.evaluate(async (nc) => { await window.ready; window.__NOCAP = nc; }, !!process.env.NOCAP);
  if (process.env.PRE) await p.evaluate(process.env.PRE);
  const crop = process.env.CROP ? process.env.CROP.split(',').map(Number) : null, tag = process.env.TAG || 't';
  for (const t of ts) { const t0 = Date.now(); await p.evaluate(tt => window.renderFrame(tt), parseFloat(t));
    const el = await p.$('canvas'); const o = { path: path.join(out, `${tag}${(+t).toFixed(2)}.png`) };
    if (crop) o.clip = { x: crop[0], y: crop[1], width: crop[2], height: crop[3] }; crop ? await p.screenshot(o) : await el.screenshot(o); console.log(t, Date.now() - t0, 'ms'); }
  await b.close(); })();
