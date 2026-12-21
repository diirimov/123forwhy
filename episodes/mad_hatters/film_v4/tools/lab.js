// node tools/lab.js page.html out.png t
const { chromium } = require('playwright');
(async () => { const [,, page, out, t] = process.argv;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + require('path').resolve(page)); await p.evaluate(async tt => { await window.ready; window.renderFrame(parseFloat(tt)); }, t || '0');
  await (await p.$('canvas')).screenshot({ path: out }); await b.close(); })();
