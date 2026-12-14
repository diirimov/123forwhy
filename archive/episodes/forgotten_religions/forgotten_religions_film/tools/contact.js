// node tools/contact.js outdir t1 t2 ...  -> PNG stills of index.html at the given times
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [,, out, ...ts] = process.argv; require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.evaluate(async () => { await window.ready; });
  for (const t of ts) {
    const t0 = Date.now();
    await p.evaluate(tt => window.renderFrame(tt), parseFloat(t));
    await (await p.$('canvas')).screenshot({ path: `${out}/f_${parseFloat(t).toFixed(2).padStart(6, '0')}.png` });
    console.log(t, Date.now() - t0, 'ms');
  }
  await b.close();
})();
