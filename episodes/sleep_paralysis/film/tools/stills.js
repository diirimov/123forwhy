// node tools/stills.js OUTDIR t1 t2 ...   several full-size stills from one page load
const { chromium } = require('playwright');
(async () => { const [,, out, ...ts] = process.argv; require('fs').mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + require('path').resolve((process.env.PAGE || 'film.html'))); await p.evaluate(() => window.ready);
  for (const t of ts) { const d = Date.now(); await p.evaluate(x => { window.renderFrame(x); document.getElementById('c').getContext('2d').getImageData(0, 0, 1, 1); }, +t); console.log(t, Date.now() - d, 'ms'); await (await p.$('canvas')).screenshot({ path: `${out}/t${(+t).toFixed(2).padStart(5, '0')}.png` }); } await b.close(); })();
