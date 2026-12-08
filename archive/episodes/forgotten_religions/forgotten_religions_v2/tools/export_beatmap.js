// node tools/export_beatmap.js  -> FORGOTTEN_RELIGIONS_V3_BEATMAP.json (music events, shots, captions, titles, narration, SFX cues)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve('film.html')); await p.evaluate(async () => { await window.ready; });
  const d = await p.evaluate(() => ({
    shots: SHOTS.map(s => ({ a: +s.a.toFixed(4), b: +s.b.toFixed(4) })),
    captions: CAPS.map(c => ({ t0: +c.t0.toFixed(3), t1: +c.t1.toFixed(3), text: c.lines.join(' / ') })),
    titles: TITLES.map(c => ({ t0: +c.t0.toFixed(3), t1: +c.t1.toFixed(3), main: c.main, sub: c.sub || '' })),
    narration: { t0: NARR_T0, text: 'Three ancient religions, almost lost to history.', voice: 'Kokoro bm_george (en-GB), speed 1.0' },
    music: { bpm: BM.bpm, bar: BM.bar, swing: BM.swing, duration: BM.duration, sections: BM.sections, blocks: BM.blocks },
  }));
  d.sfx = JSON.parse(fs.readFileSync('tools/sfx_cues.json'));
  fs.writeFileSync('FORGOTTEN_RELIGIONS_V3_BEATMAP.json', JSON.stringify(d, null, 1));
  console.log(d.shots.length, 'shots', d.captions.length, 'captions', d.titles.length, 'titles', d.sfx.length, 'sfx');
  await br.close();
})();
