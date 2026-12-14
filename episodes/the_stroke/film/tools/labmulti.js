// node tools/labmulti.js OUTDIR page.html#hash@t [...]   -> OUTDIR/<hash>_<t>.png (one browser, many stills)
const { chromium } = require('playwright'), path = require('path');
(async () => { const [,, out, ...jobs] = process.argv; const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const j of jobs) { const [pg, t] = j.split('@'), [f, h] = pg.split('#'); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => console.log('ERR', h, e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
    await p.goto('file://' + path.resolve(f) + (h ? '#' + h : '')); await p.evaluate(async tt => { await window.ready; window.renderFrame(parseFloat(tt)); }, t || '0');
    await (await p.$('canvas')).screenshot({ path: `${out}/${h}_${t}.png` }); await p.close(); }
  await b.close(); })();
