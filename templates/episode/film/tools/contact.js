// node contact.js PAGE OUTDIR t1 t2 ...   -> OUTDIR/f_0012.50.png ... (zero-padded so they sort by time); prints page errors
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [,, page, out, ...ts] = process.argv;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto('file://' + path.resolve(page)); await p.evaluate(async () => { await window.ready; });
  for (const t of ts) {
    try { await p.evaluate(tt => window.renderFrame(tt), parseFloat(t)); }
    catch (e) { console.log('ERR at', t, e.message.split('\n').slice(0, 4).join(' | ')); continue; }
    await (await p.$('canvas')).screenshot({ path: `${out}/f_${parseFloat(t).toFixed(2).padStart(7, '0')}.png` });
  }
  await b.close();
})();
