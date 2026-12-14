// node setup/checks/compare_pages.js A.html B.html t1 t2 ...  -> asserts both pages render byte-identical frames
// Used to prove that a vendored copy (template, engine refresh) draws exactly what the archived film drew.
const { chromium } = require('playwright'); const path = require('path'); const crypto = require('crypto');
(async () => {
  const [,, A, B, ...ts] = process.argv; const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const grab = async (page) => { const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + path.resolve(page)); await p.evaluate(async () => { await window.ready; });
    const out = []; for (const t of ts) out.push(await p.evaluate(t => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/png'); }, +t));
    await p.close(); return { out, errs }; };
  const a = await grab(A), b = await grab(B); let bad = 0;
  ts.forEach((t, i) => { const ha = crypto.createHash('md5').update(a.out[i]).digest('hex').slice(0, 10), hb = crypto.createHash('md5').update(b.out[i]).digest('hex').slice(0, 10);
    const same = ha === hb; if (!same) bad++; console.log(`t=${t}\t${ha}\t${hb}\t${same ? 'identical' : 'DIFFERENT'}\t${(a.out[i].length / 1024) | 0} KB`); });
  if (a.errs.length || b.errs.length) { console.log('page errors:', a.errs, b.errs); bad++; }
  await br.close(); console.log(bad ? 'FAIL' : 'PASS: identical frames'); process.exit(bad ? 1 : 0);
})();
