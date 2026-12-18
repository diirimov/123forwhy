// node tools/stills.js page.html outdir t1 t2 ... : render several stills in one browser session (half-size jpg contact sheet + full pngs)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => { const [,, page, out, ...ts] = process.argv; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(page)); await p.evaluate(async (nc) => { await window.ready; window.__NOCAP = nc; }, !!process.env.NOCAP);
  for (const t of ts) { const t0 = Date.now(); await p.evaluate(tt => window.renderFrame(tt), parseFloat(t)); await (await p.$('canvas')).screenshot({ path: path.join(out, `t${(+t).toFixed(2)}.png`) }); console.log(t, Date.now() - t0, 'ms'); }
  await b.close(); })();
