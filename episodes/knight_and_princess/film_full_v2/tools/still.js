// node tools/still.js page.html out.png t [w h] ["JS to run first"]   (several times: t1,t2,.. -> out_t.png)
const { chromium } = require('playwright');
(async () => { const [,, page, out, t, w, h, js] = process.argv; const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: +(w || 1080), height: +(h || 1920) } });
  p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); }); p.on('pageerror', e => console.log('ERR', e.message)); p.setDefaultTimeout(150000); await p.goto('file://' + require('path').resolve(page)); if (js) await p.evaluate(js);
  const T = (t || '0').split(','); for (const q of T) { const ms = await p.evaluate(async tt => { if (window.ready) await window.ready; const a = performance.now(); window.renderFrame(parseFloat(tt)); return performance.now() - a; }, q); await (await p.$('canvas')).screenshot({ path: T.length > 1 ? out.replace('.png', `_${q}.png`) : out }); if (process.env.MS) console.log(q, ms.toFixed(0)); }
  await b.close(); })();
