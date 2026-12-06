// node tools/labnamed.js OUTDIR page.html name=hash@t [name=hash@t ...]   -> OUTDIR/name.jpg (1080x1920 JPEG)
// The hash may hold a JSON argument after ':' (written plain; it is URL-encoded here). One browser for all stills.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => { const [,, out, page, ...items] = process.argv; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const it of items) { const eq = it.indexOf('='), at = it.lastIndexOf('@'); const name = it.slice(0, eq), h = it.slice(eq + 1, at), t = parseFloat(it.slice(at + 1));
    const ci = h.indexOf(':'), hash = ci < 0 ? h : h.slice(0, ci) + ':' + encodeURIComponent(h.slice(ci + 1));
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('ERR', name, e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', name, m.text()); });
    await p.goto('file://' + path.resolve(page) + '#' + hash); const t0 = Date.now();
    await p.evaluate(async tt => { await window.ready; window.renderFrame(tt); }, t);
    const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.9)); fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(d.split(',')[1], 'base64'));
    console.log(name, (Date.now() - t0) + 'ms'); await p.close(); }
  await b.close(); })();
