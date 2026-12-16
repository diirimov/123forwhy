// node review/v4o_shot.js OUT.png "<js drawing on ctx (c), may use t>"  -> runs the code on a blank canvas in the film page and saves it (debug helper)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('console', m.text()));
  await p.goto('file://' + path.resolve('film.html')); await p.evaluate(async () => { await window.ready; });
  console.log(await p.evaluate(code => { try { const c = document.getElementById('c').getContext('2d'); c.setTransform(1,0,0,1,0,0); c.fillStyle = '#888'; c.fillRect(0,0,1080,1920); return String(new Function('c', code)(c)); } catch (e) { return e.stack; } }, process.argv[3]));
  await (await p.$('canvas')).screenshot({ path: process.argv[2] }); await b.close(); })();
