// Exports FORGOTTEN_GODS_BEATMAP.json for the film: measured music beat map + the edit (shots, titles, captions) + SFX cue sheet.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto('file://' + path.resolve('index.html')); await pg.evaluate(async () => { await window.ready; });
  const edit = await pg.evaluate(() => ({
    shots: SHOTS.map(s => ({ t0: +s.a.toFixed(4), t1: +s.b.toFixed(4), shot: s.fn.name || 'anon' })),
    titles: TITLES.slice().sort((x, y) => x.t0 - y.t0).map(T => ({ t0: +T.t0.toFixed(4), t1: +T.t1.toFixed(4), text: T.main, sub: T.sub || null })),
    captions: CAPS.slice().sort((x, y) => x.t0 - y.t0).map(c => ({ t0: +c.t0.toFixed(4), t1: +c.t1.toFixed(4), text: c.lines.join(' '), highlight: c.allHl ? c.lines : c.hl })),
  }));
  await b.close();
  const bm = JSON.parse(fs.readFileSync('tools/bm/beat_map.json'));
  const out = {
    title: 'FORGOTTEN RELIGIONS OF HUMANITY', soundtrack: 'FORGOTTEN_GODS_V2_FINAL (unaltered)', bpm: 130, meter: '4/4',
    duration_s: bm.duration, fps: 60, resolution: [1080, 1920],
    narration: { text: 'Three forgotten religions of humanity.', t0: 0.10, t1: 2.73, voice: 'Kokoro bm_george, speed 1.1' },
    sections: bm.sections, bars: bm.bars, beats: bm.beats, s16: bm.s16, events: bm.events,
    breaks: bm.breaks, low_breaks: bm.low_breaks, ...edit,
    sfx_cues: JSON.parse(fs.readFileSync('tools/bm/sfx_cues.json')),
  };
  fs.writeFileSync('FORGOTTEN_GODS_BEATMAP.json', JSON.stringify(out, null, 1));
  console.log('shots', edit.shots.length, 'titles', edit.titles.length, 'captions', edit.captions.length, 'sfx', out.sfx_cues.length);
})();
