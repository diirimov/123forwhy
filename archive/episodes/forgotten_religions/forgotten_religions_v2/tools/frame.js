// node tools/frame.js PAGE OUT.png t [x y w h]  -> one frame (optionally cropped)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [,, page, out, t, x, y, w, h] = process.argv;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(page)); await p.evaluate(async () => { await window.ready; });
  await p.evaluate(tt => window.renderFrame(tt), parseFloat(t));
  const clip = x ? { x: +x, y: +y, width: +w, height: +h } : undefined;
  await p.screenshot({ path: out, clip }); await b.close();
})();
