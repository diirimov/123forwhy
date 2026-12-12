// node tools/shot_timeline.js page.html OUT.json — writes the delivered shot list (start/end s, frames, name, the
// captions on screen) from the live page, so the timeline always matches the film.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => { const [,, page, out] = process.argv; const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.goto('file://' + path.resolve(page)); await p.evaluate(() => window.ready);
  const r = await p.evaluate(() => ({ shots: SHOTS.map((s, i) => ({ n: i + 1, a: +s.a.toFixed(3), b: +s.b.toFixed(3), f0: Math.round(s.a * 60), f1: Math.round(s.b * 60) - 1, name: s.name || '' })),
    dur: BM.duration, captions: CAPS.map(c => ({ in: c.a ?? c.t0 ?? c.start, out: c.b ?? c.t1 ?? c.end, text: (c.lines || c.text || []).join ? (c.lines || c.text).join(' / ') : String(c.lines || c.text) })) }));
  r.shots.forEach(s => { s.captions = r.captions.filter(c => c.in < s.b && c.out > s.a).map(c => c.text); });
  fs.writeFileSync(out, JSON.stringify({ duration: r.dur, frames: Math.round(r.dur * 60), fps: 60, shots: r.shots }, null, 1)); console.log(r.shots.length, 'shots'); await b.close(); })();
