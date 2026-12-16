// node review/v4o_dbg.js "<js expression>"  -> evaluates in the film page (debug helper)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('console', m.text()));
  await p.goto('file://' + path.resolve('film.html')); await p.evaluate(async () => { await window.ready; });
  console.log(JSON.stringify(await p.evaluate(process.argv[2]))); await b.close(); })();
