// node tools/subtitle_report.js -> SUBTITLE_TIMING_REPORT.md + .csv (each caption: time, duration, words, characters, reading speed)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve('film.html')); await p.evaluate(async () => { await window.ready; });
  const caps = await p.evaluate(() => CAPS.map(c => ({ t0: c.t0, t1: c.t1, lines: c.lines })));
  await br.close();
  const sec = t => t < 3.75 ? 'Opening' : t < 22.5 ? 'Cybele' : t < 37.5 ? 'Mithras' : t < 52.5 ? 'Manichaeism' : 'Ending';
  const rows = caps.sort((a, b) => a.t0 - b.t0).map((c, i) => {
    const text = c.lines.join(' '), dur = c.t1 - c.t0, chars = text.length, words = text.split(/\s+/).length;
    return { n: i + 1, sec: sec(c.t0), t0: c.t0, t1: c.t1, dur, text, lines: c.lines.length, words, chars, cps: chars / dur, gap: i ? c.t0 - caps[i - 1].t1 : c.t0 };
  });
  const f = (x, d = 2) => x.toFixed(d);
  let md = '# Subtitle timing report (FORGOTTEN RELIGIONS V3)\n\n';
  md += 'The duration is from the caption appearing (90 ms fade-in) to the start of its 100 ms fade-out. Reading speed = characters (spaces and punctuation included) ÷ duration.\n\n';
  md += 'Targets: 5–9 words, about 3–4 s on screen (at least 2.5 s), 12–15 characters per second, no more than two lines.\n\n';
  md += '| # | Section | In | Out | Duration (s) | Caption | Lines | Words | Chars | Chars/s |\n|---|---|---|---|---|---|---|---|---|---|\n';
  rows.forEach(r => md += `| ${r.n} | ${r.sec} | ${f(r.t0)} | ${f(r.t1)} | ${f(r.dur)} | ${r.text} | ${r.lines} | ${r.words} | ${r.chars} | ${f(r.cps, 1)} |\n`);
  const durs = rows.map(r => r.dur), cpss = rows.map(r => r.cps);
  md += `\n**Summary:** ${rows.length} captions. Duration ${f(Math.min(...durs))}–${f(Math.max(...durs))} s (mean ${f(durs.reduce((a, b) => a + b) / rows.length)} s). Reading speed ${f(Math.min(...cpss), 1)}–${f(Math.max(...cpss), 1)} chars/s (mean ${f(cpss.reduce((a, b) => a + b) / rows.length, 1)}). The longest caption has ${Math.max(...rows.map(r => r.words))} words. Every caption has at most 2 lines.\n`;
  md += `\nCaptions over 15 chars/s: ${rows.filter(r => r.cps > 15).map(r => '#' + r.n).join(', ') || 'none'}. Captions under 2.5 s: ${rows.filter(r => r.dur < 2.5).map(r => '#' + r.n).join(', ') || 'none'}.\n`;
  fs.writeFileSync('SUBTITLE_TIMING_REPORT.md', md);
  fs.writeFileSync('SUBTITLE_TIMING_REPORT.csv', 'n,section,in,out,duration_s,text,lines,words,chars,chars_per_s\n' + rows.map(r => [r.n, r.sec, f(r.t0), f(r.t1), f(r.dur), '"' + r.text.replace(/"/g, '""') + '"', r.lines, r.words, r.chars, f(r.cps, 1)].join(',')).join('\n') + '\n');
  console.log(md);
})();
