// node tools/labh.js page.html#hash out.png t
const { chromium } = require('playwright');
(async () => { const [,, page, out, t] = process.argv; const [f, h] = page.split('#');
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + require('path').resolve(f) + (h ? '#' + h : '')); await p.evaluate(async tt => { await window.ready; window.renderFrame(parseFloat(tt)); }, t || '0');
  await (await p.$('canvas')).screenshot({ path: out }); await b.close(); })();
