// node tools/shotlist.js [film.html]  -> the registered shot list after every script has loaded, gaps and overlaps,
// and caption in/out times that sit close to a cut (CLAUDE.md §5: never change a caption on a cut frame; enter
// 0.1-0.25 s after a cut). Also prints page errors (a const clash silently drops a whole script's shots).
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const page = process.argv[2] || 'film.html';
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto('file://' + path.resolve(page)); await p.evaluate(async () => { await window.ready; });
  const r = await p.evaluate(() => ({
    shots: SHOTS.map(s => ({ a: s.a, b: s.b, src: (s.fn.toString().match(/s3[a-e]|sa2[abc]|SA2C|saMirror2|sa\w+/) || [''])[0] })).sort((x, y) => x.a - y.a),
    caps: CAPS.map(c => ({ t0: c.t0, t1: c.t1, text: c.lines.join(' / ') })), dur: BM.duration,
  }));
  await b.close();
  let prev = null; const cuts = [];
  console.log('SHOTS (' + r.shots.length + ')');
  for (const s of r.shots) {
    const flag = prev ? (s.a > prev.b + 1e-3 ? '  GAP ' + (s.a - prev.b).toFixed(3) : s.a < prev.b - 1e-3 ? '  OVERLAP ' + (prev.b - s.a).toFixed(3) : '') : '';
    console.log(`  ${s.a.toFixed(4).padStart(8)} – ${s.b.toFixed(4).padStart(8)}  ${(s.b - s.a).toFixed(3)} s  ${flag}`);
    if (prev) cuts.push(s.a); prev = s;
  }
  if (prev && prev.b < r.dur - 0.02) console.log('  END GAP: last shot ends', prev.b.toFixed(3), 'of', r.dur.toFixed(3));
  console.log('CAPTIONS vs cuts');
  for (const c of r.caps) {
    const near = (t) => cuts.filter(x => Math.abs(x - t) < 0.1).map(x => (t - x >= 0 ? '+' : '') + (t - x).toFixed(3));
    const i0 = near(c.t0), i1 = near(c.t1);
    const inside = cuts.filter(x => x > c.t0 + 0.1 && x < c.t1 - 0.1).length;
    console.log(`  ${c.t0.toFixed(2)}–${c.t1.toFixed(2)}  ${c.text.padEnd(36)} in:${i0.join(',') || 'ok'} out:${i1.join(',') || 'ok'} cuts inside: ${inside}`);
  }
})();
