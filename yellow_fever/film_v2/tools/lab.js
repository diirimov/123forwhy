// node tools/lab.js lab/page.html out.png [arg]  -> renders window.drawLab(arg) and screenshots the canvas
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [,, page, out, arg] = process.argv;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('console', m.text()));
  await p.goto('file://' + path.resolve(page)); await p.evaluate(async () => { await window.ready; });
  const t0 = Date.now(); try { await p.evaluate(a => window.drawLab(a), arg || ''); } catch (e) { console.log('ERR', e.message.split('\n').slice(0, 6).join(' | ')); }
  console.log('draw ms', Date.now() - t0);
  await (await p.$('canvas')).screenshot({ path: out }); await b.close();
})();
