// node review/v4m_sharp.js film.html OUTDIR t1 t2 ... : review stills with the soft-focus layers drawn sharp (to check anatomy that the final blur hides)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => { const [,, page, out, ...ts] = process.argv; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(page)); await p.evaluate(async () => { await window.ready; });
  await p.evaluate(() => { soft = (ctx, key, k, fn) => fn(ctx); });
  for (const t of ts) { await p.evaluate(tt => window.renderFrame(tt), parseFloat(t)); await (await p.$('canvas')).screenshot({ path: path.join(out, `t${(+t).toFixed(2)}.png`) }); }
  await b.close(); })();
