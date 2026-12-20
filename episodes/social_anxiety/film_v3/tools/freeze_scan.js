// node tools/freeze_scan.js PAGE T0 T1 STEP > scan.tsv
// The user's V3 brief: "Check the entire film for similar animation freezes". Renders the film every STEP seconds with
// the film grain switched off (grain changes every frame and would hide a frozen picture), downsamples each frame to
// 135x240 grey, and prints, for each step, the mean and 99th-percentile absolute change from the previous sample
// (0-255). A held picture reads ~0; breathing / blinking / a camera drift read clearly above it.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [,, page, a, b, st] = process.argv; const T0 = +a, T1 = +b, S = +(st || 0.1);
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error('ERR', e.message));
  await p.goto('file://' + path.resolve(page)); await p.evaluate(async () => { await window.ready; });
  await p.evaluate(() => { const _p = window.post; window.post = (c, t, o) => _p(c, t, Object.assign({}, o, { grain: 0 }));
    window.__small = document.createElement('canvas'); window.__small.width = 135; window.__small.height = 240; });
  let prev = null;
  console.log('t\tmean\tp99');
  for (let i = 0; T0 + i * S <= T1 + 1e-9; i++) {
    const t = +(T0 + i * S).toFixed(4);
    const g = await p.evaluate(tt => { window.renderFrame(tt); const s = window.__small, x = s.getContext('2d'); x.drawImage(document.getElementById('c'), 0, 0, 135, 240);
      const d = x.getImageData(0, 0, 135, 240).data, o = new Array(135 * 240); for (let k = 0; k < o.length; k++) o[k] = (d[4 * k] * 0.3 + d[4 * k + 1] * 0.59 + d[4 * k + 2] * 0.11); return o; }, t);
    if (prev) { const df = g.map((v, k) => Math.abs(v - prev[k])).sort((u, w) => u - w); const mean = df.reduce((s, v) => s + v, 0) / df.length;
      console.log(`${t.toFixed(3)}\t${mean.toFixed(3)}\t${df[Math.floor(df.length * 0.99)].toFixed(2)}`); }
    prev = g;
  }
  await br.close();
})();
