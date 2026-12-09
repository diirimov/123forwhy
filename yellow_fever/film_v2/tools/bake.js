// node tools/bake.js SET VARIANT  -> underpaint/out/SET_VARIANT_<layer>.png + .json meta
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [,, name, variant = 'day'] = process.argv;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('console', m.text()));
  await p.goto('file://' + path.resolve('underpaint/bake.html')); await p.evaluate(async () => { await window.ready; });
  const t0 = Date.now(); const r = await p.evaluate(([n, v]) => window.bake(n, v), [name, variant]);
  for (const k in r.layers) fs.writeFileSync(`underpaint/out/${name}_${variant}_${k}.png`, Buffer.from(r.layers[k].split(',')[1], 'base64'));
  fs.writeFileSync(`underpaint/out/${name}_${variant}.json`, JSON.stringify(r.meta));
  console.log(name, variant, Object.keys(r.layers).join(','), 'ms', Date.now() - t0); await b.close();
})();
