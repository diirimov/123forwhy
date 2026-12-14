// node tools/subtitle_report.js [film.html] [OUT_BASENAME]
// -> SUBTITLE_TIMING_REPORT.md + .csv: every caption with its time, duration, words, characters, reading speed and
// the house checks of CLAUDE.md §5 (2.1-3.6 s on screen, 10-15 chars/s, 4-9 words, <= 2 lines, no overlaps,
// not changing on a cut frame). Generalised from Forgotten Religions V2 tools/subtitle_report.js: sections come
// from BM.sections and shot cuts from SHOTS, so it works for any gen-2 film exposing CAPS.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const page = process.argv[2] || 'film.html', base = process.argv[3] || 'SUBTITLE_TIMING_REPORT';
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve(page)); await p.evaluate(async () => { await window.ready; });
  const d = await p.evaluate(() => ({ caps: CAPS.map(c => ({ t0: c.t0, t1: c.t1, lines: c.lines })),
    cuts: (typeof SHOTS !== 'undefined' ? SHOTS.map(s => s.a) : []),
    secs: (typeof BM !== 'undefined' && BM.sections ? BM.sections.map(s => ({ name: s.name || s.label || '', t: s.t ?? s.start ?? s.t0 ?? 0 })) : []) }));
  await br.close();
  const sec = t => { let n = ''; for (const s of d.secs) if (t >= s.t) n = s.name; return n; };
  const caps = d.caps.sort((a, b) => a.t0 - b.t0);
  const rows = caps.map((c, i) => {
    const text = c.lines.join(' '), dur = c.t1 - c.t0, chars = text.length, words = text.split(/\s+/).filter(Boolean).length;
    const gap = i ? c.t0 - caps[i - 1].t1 : c.t0, onCut = d.cuts.some(x => Math.abs(x - c.t0) < 1 / 120 || Math.abs(x - c.t1) < 1 / 120);
    const issues = [];
    if (dur < 2.1) issues.push('short<2.1s'); if (dur > 3.6 && i < caps.length - 1) issues.push('long>3.6s');
    const cps = chars / dur; if (cps > 15) issues.push('fast>15cps'); if (cps < 8) issues.push('slow<8cps');
    if (words < 4 && i < caps.length - 1) issues.push('<4 words'); if (words > 9) issues.push('>9 words');
    if (c.lines.length > 2) issues.push('>2 lines'); if (gap < 0) issues.push('OVERLAP'); if (onCut) issues.push('changes on a cut frame');
    return { n: i + 1, sec: sec(c.t0), t0: c.t0, t1: c.t1, dur, text, lines: c.lines.length, words, chars, cps, gap, issues };
  });
  const f = (x, k = 2) => x.toFixed(k);
  let md = `# Subtitle timing report\n\n${rows.length} captions (house range 12-16). Checks: CLAUDE.md §5.\n\n| # | section | in | out | dur | lines | words | chars | chars/s | gap | text | issues |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n`;
  for (const r of rows) md += `| ${r.n} | ${r.sec} | ${f(r.t0)} | ${f(r.t1)} | ${f(r.dur)} | ${r.lines} | ${r.words} | ${r.chars} | ${f(r.cps, 1)} | ${f(r.gap)} | ${r.text.replace(/\|/g, '/')} | ${r.issues.join(', ') || 'ok'} |\n`;
  const nIss = rows.filter(r => r.issues.length).length; md += `\n${nIss} caption(s) with issues.\n`;
  fs.writeFileSync(base + '.md', md);
  fs.writeFileSync(base + '.csv', 'n,section,in,out,dur,lines,words,chars,cps,gap,text,issues\n' + rows.map(r => [r.n, r.sec, f(r.t0, 3), f(r.t1, 3), f(r.dur, 3), r.lines, r.words, r.chars, f(r.cps, 2), f(r.gap, 3), JSON.stringify(r.text), JSON.stringify(r.issues.join('; '))].join(',')).join('\n') + '\n');
  console.log(`${rows.length} captions, ${nIss} with issues -> ${base}.md / .csv`);
})();
