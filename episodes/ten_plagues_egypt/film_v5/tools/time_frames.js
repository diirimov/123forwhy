// time renderFrame(t) on a page: node tools/time_frames.js PAGE t1 t2 ...  (prints ms per frame; run it alone)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
    const [page_, ...ts] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => console.log('PAGEERR', e.message));
    await p.goto('file://' + path.resolve(page_)); await p.evaluate(() => window.ready);
    for (const t of ts) { const ms = await p.evaluate(tt => { const a = performance.now(); window.renderFrame(+tt); return performance.now() - a; }, t); console.log(`t=${t}  ${ms.toFixed(0)} ms`); }
    await b.close();
})();
