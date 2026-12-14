// node tools/stills.js PAGE OUT.jpg t1 t2 ...  -> one row of frames (each 360x640) with time labels
const { chromium } = require('playwright'); const path = require('path'); const { execFileSync } = require('child_process'); const fs = require('fs');
(async () => {
  const [,, page, out, ...ts] = process.argv;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto('file://' + path.resolve(page)); await p.evaluate(async () => { await window.ready; });
  const dir = fs.mkdtempSync('/tmp/claude-0/st'); const files = [];
  for (const t of ts) { const st = Date.now(); await p.evaluate(tt => window.renderFrame(tt), parseFloat(t)); const f = path.join(dir, `s_${t}.png`); await p.screenshot({ path: f }); files.push(f); console.log(t, Date.now() - st, 'ms'); }
  await b.close();
  execFileSync('python3', ['-c', `
import sys; from PIL import Image, ImageDraw
fs=sys.argv[2:]; ims=[Image.open(f).convert('RGB').resize((360,640)) for f in fs]
m=Image.new('RGB',(360*len(ims),660),'black'); d=ImageDraw.Draw(m)
for i,(im,f) in enumerate(zip(ims,fs)): m.paste(im,(i*360,20)); d.text((i*360+6,4),f.split('s_')[-1][:-4],fill='white')
m.save(sys.argv[1],quality=88)`, out, ...files]);
})();
